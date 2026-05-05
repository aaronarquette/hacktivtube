const PostModel = require("../models/PostModel")

const postTypeDefs = `#graphql
  type Comment {
    content: String
    username: String
    createdAt: String
    updatedAt: String
  }

  type Like {
    username: String
    createdAt: String
    updatedAt: String
  }

  type Post {
    _id: ID
    content: String
    tags: [String]
    imgUrl: String
    AuthorId: ID
    comments: [Comment]
    likes: [Like]
    createdAt: String
    updatedAt: String
  }

  type Query {
    posts: [Post]
  }

  type Mutation {
    addPost(content: String, tags: [String], imgUrl: String): Post
    commentPost(postId: ID, content: String): Comment
  }
`

const postResolver = {
  Query: {
    posts: async (_, args) => {
      let posts = await PostModel.readPosts();
      return posts;
    }
  },

  Mutation: {
    addPost: async (_, {content, tags, imgUrl}, contextValue) => {
      let user = await contextValue.authentication();

      if (!content) throw new Error('Post content is required');

      if (imgUrl && !/https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/.test(imgUrl)) throw new Error('Invalid image url');

      let post = {
        content, tags, imgUrl,
        AuthorId: user._id,
        comments: [],
        likes: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      let postId = await PostModel.create(post);

      post._id = postId.insertedId;

      return post;
    },
    commentPost: async (_, {postId, content}, contextValue) => {
      let user = await contextValue.authentication()

      if (!content) throw new Error('Comment cannot be empty');
      
      let postExists = await PostModel.findPost(postId);

      if (!postExists) throw new Error('Post does not exist');

      let comment = {
        content,
        username: user.username,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      let status = await PostModel.commentPost(postId, comment)

      console.log(status)
      
      if (!status.acknowledged) throw new Error('Post comment failed');

      return comment;
    }
  }
}

module.exports = {
  postTypeDefs,
  postResolver
}