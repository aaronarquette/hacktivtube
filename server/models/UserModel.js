const database = require("../config/mongodb");

class UserModel {
  static collection() {
    return database.collection("users");
  }

  async static create(userData) {
    await this.collection().insertOne(userData)
    return userData;
  }

  async static findEmail(email) {
    const user = this.collection().findOne({email})
    return user;
  }

  async static findUsername(username) {
    const user = this.collection().findOne({username})
    return user;
  }
};

module.exports = UserModel;