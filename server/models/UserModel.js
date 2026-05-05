const database = require("../config/mongodb");

class UserModel {
  static collection() {
    return database.collection("users");
  }

  static async create(userData) {
    // insertOne response: an object key "insertedId" and value of ObjectId
    let id = await this.collection().insertOne(userData)
    return id.insertedId;
  }

  static async findByEmail(email) {
    const user = this.collection().findOne({email})
    return user;
  }

  static async findByUsername(username) {
    const user = this.collection().findOne({username})
    return user;
  }

  static async findById(_id) {
    const user = this.collection().findOne({_id})
    return user;
  }
};

module.exports = UserModel;