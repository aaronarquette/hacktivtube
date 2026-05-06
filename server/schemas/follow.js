const { ObjectId } = require("mongodb");
const FollowModel = require("../models/FollowModel");
const UserModel = require("../models/UserModel");

const followTypeDefs = `#graphql
  type Follow {
    FollowingId: ID
    FollowerId: ID
    createdAt: String
    updatedAt: String
  }

  type Query {
    getFollowers(userId: ID): [Follow]
    getFollowing(userId: ID): [Follow]
  }

  type Mutation {
    toggleFollow(FollowingId: ID): Follow
  }
`

const followResolver = {
  Query: {
    getFollowers: async (_, {userId}, contextValue) => {
      let user = await contextValue.authentication();

      if (!userId) throw new Error('User ID cannot be empty');
      let followers = await FollowModel.getFollowers(userId);
      return followers;
    },
    getFollowing: async (_, {userId}, contextValue) => {
      let user = await contextValue.authentication();

      if (!userId) throw new Error('User ID cannot be empty');

      let following = await FollowModel.getFollowing(userId);
      return following;
    }
  },
  Mutation: {
    toggleFollow: async (_, {FollowingId}, contextValue) => {
      let user = await contextValue.authentication();

      // Validation: FollowingId exists
      if (!FollowingId) throw new Error('Following ID cannot be empty');

      // Validation: Not Self
      if (FollowingId === user._id.toString()) throw new Error ('You cannot follow yourself');

      // Validation: Check if user exists
      let following;
      try {
        following = await UserModel.getUserById(FollowingId);
      } catch (e) {
        console.log(e)
        throw new Error('User does not exist');
      }

      let follow = await FollowModel.findFollowing(user._id, following._id)

      if (follow) {
        let status = await FollowModel.delFollow(follow._id)

        if (!status.acknowledged) throw new Error('Unfollow failed');

      } else {

        const now = new Date().toISOString();
        follow = {
          FollowerId: user._id,
          FollowingId: new ObjectId(FollowingId),
          createdAt: now,
          updatedAt: now,
        }
        let id = await FollowModel.addFollow(follow)
        if (!id) throw new Error('Follow failed')
      }
      return follow;
    }
  }
}

module.exports = {
  followTypeDefs,
  followResolver
}