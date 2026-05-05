const { ObjectId } = require("mongodb");
const database = require("../config/mongodb");

class PostModel {
  static collection() {
    return database.collection("posts")
  }

  static async readPosts() {
    //TODO: add pagination
    let posts = await this.collection().find().limit(10)
    return posts;
  }

  static async create(newPost) {
    let postId = await this.collection().insertOne(newPost);
    return postId;
  }

  // Returns boolean -> if the post exists, it returns true, if not then it returns false
  static async findPost(postId) {
    return await this.collection().countDocuments({_id: new ObjectId(postId)}, {limit: 1})
  }

  static async commentPost(postId, comment) {
    let status = await this.collection().updateOne(
      {_id: new ObjectId(postId)},
      {$push: {comments: comment}}
    );
    return status;
  }
  
}

module.exports = PostModel;