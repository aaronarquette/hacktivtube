const { ObjectId } = require("mongodb");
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

  static async getUserByEmail(email) {
    const user = await this.collection().findOne({ email })
    return user;
  }

  static async findByUsername(username) {
    const user = await this.collection().findOne({ username })
    return user;
  }

  static async getUserById(userId) {
    // const user = await this.collection().findOne({_id: new ObjectId(userId)})
    const agg = [
      {
        '$match': {
          '_id': new ObjectId(userId)
        }
      }, {
        '$lookup': {
          'from': 'follows',
          'localField': '_id',
          'foreignField': 'FollowingId',
          'as': 'follower'
        }
      }, {
        '$lookup': {
          'from': 'follows',
          'localField': '_id',
          'foreignField': 'FollowerId',
          'as': 'following'
        }
      }
    ];

    const user = await this.collection().aggregate(agg).toArray()
    return user;
  }

  static async searchUser(name) {
    console.log(name)
    let users = await this.collection().find({
      $or: [
        { username: { $regex: name, $options: 'i' } },
        { name: { $regex: name, $options: 'i' } },
      ]
    }).toArray();
    return users;
  }
};

module.exports = UserModel;