const database = require("../config/mongodb");

class PostModel {
  static collection() {
    return database.collection("posts")
  }

  static async create(newPost) {
    await this.collection().insertOne(newPost);
    return newPost;
  }
}

module.exports = PostModel;