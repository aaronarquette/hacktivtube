const { ObjectId } = require("mongodb");
const database = require("../config/mongodb");

class PostModel {
  static collection() {
    return database.collection("posts")
  }

  static async getPosts() {
    //TODO: add pagination
    const agg = [
      /* {
        '$limit': 10
      }, {
        '$skip': 1
      },  */{
        '$lookup': {
          'from': 'users',
          'localField': 'AuthorId',
          'foreignField': '_id',
          'as': 'authorDetail'
        }
      }, {
        '$unwind': {
          'path': '$authorDetail',
          'preserveNullAndEmptyArrays': true
        }
      }, {
        '$project': {
          'authorDetail.password': false,
          'authorDetail.email': false
        }
      }, {
        '$sort': {
          'createdAt': -1,
        }
      },
    ];

    let posts = await this.collection().aggregate(agg).toArray();
    console.log(posts)
    return posts;
  }

  static async create(newPost) {
    let postId = await this.collection().insertOne(newPost);
    return postId;
  }

  // Returns boolean -> if the post exists, it returns true, if not then it returns false
  static async findPostById(postId) {
    return await this.collection().countDocuments({ _id: new ObjectId(postId) }, { limit: 1 })
  }

  // Returns post data
  static async getPostById(postId) {
    const agg = [
      {
        '$match': {
          '_id': new ObjectId(postId)
        }
      }, {
        '$lookup': {
          'from': 'users',
          'localField': 'AuthorId',
          'foreignField': '_id',
          'as': 'authorDetail'
        }
      }, {
        '$unwind': {
          'path': '$authorDetail',
          'preserveNullAndEmptyArrays': true
        }
      }, {
        '$project': {
          'authorDetail.password': false,
          'authorDetail.email': false
        }
      },
    ];

    const post = await this.collection().aggregate(agg).next();
    return post;
  }

  static async commentPost(postId, comment) {
    let status = await this.collection().updateOne(
      { _id: new ObjectId(postId) },
      { $push: { comments: comment } }
    );
    return status;
  }

  static async addPostLike(postId, like) {
    return await this.collection().updateOne(
      { _id: new ObjectId(postId) },
      { $push: { likes: like } }
    );
  }

  static async delPostLike(postId, like) {
    return await this.collection().updateOne(
      { _id: new ObjectId(postId) },
      { $pull: { likes: like } }
    )
  }
}

module.exports = PostModel;