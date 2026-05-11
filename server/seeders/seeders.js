require('dotenv').config()
const fs = require('fs')
const database = require('../config/mongodb');
const { ObjectId } = require('mongodb');

const users = JSON.parse(fs.readFileSync('./seeders/users.json', 'utf-8'));
const posts = JSON.parse(fs.readFileSync('./seeders/posts.json', 'utf-8'));
const follows = JSON.parse(fs.readFileSync('./seeders/follows.json', 'utf-8'));

async function seed() {
  const now = new Date().toISOString();
  const userTable = database.collection('users')
  const postTable = database.collection('posts')
  const followTable = database.collection('follows')

  // Generate ObjectID for each user
  users.forEach((user) => {
    user._id = new ObjectId()
  })

  posts.forEach((post, i) => {
    post.AuthorId = users[i % users.length]._id
    post.createdAt = now
    post.updatedAt = now
    post.comments.forEach((comment) => {
      comment.createdAt = now
      comment.updatedAt = now
    })
    post.likes.forEach((like) => {
      like.createdAt = now
      like.updatedAt = now
    })
  })

  follows.forEach((follow) => {
    follow.FollowerId = users.find((user) => user.username === follow.FollowerId)._id
    follow.FollowingId = users.find((user) => user.username === follow.FollowingId)._id
    follow.createdAt = now
    follow.updatedAt = now
  })

  // const userIds = await userTable.insertMany(users)
  // const followIds = await followTable.insertMany(follows)
  const postIds = await postTable.insertMany(posts)

  // console.log(userIds, '<-- User Seeding Response');
  // console.log(followIds, '<-- Follow Seeding Response'):
  console.log(postIds, '<-- Post Seeding Response');
}

(async () => {await seed()})()