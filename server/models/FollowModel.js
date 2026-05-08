const { ObjectId } = require("mongodb");
const database = require("../config/mongodb");

class FollowModel {
  static collection() {
    return database.collection("follows");
  }

  static async findFollowing(FollowerId, FollowingId) {
    let follow = await this.collection().findOne({
      FollowerId: FollowerId, 
      FollowingId: FollowingId,
    })
    return follow;
  }

  static async addFollow(follow) {
    let id = await this.collection().insertOne(follow)
    return id;
  }

  static async delFollow(id) {
    let status = await this.collection().deleteOne({
      _id: id,
    });
    return status;
  }
}

module.exports = FollowModel;