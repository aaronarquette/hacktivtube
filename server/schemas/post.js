const redis = require("../config/redis");
const PostModel = require("../models/PostModel");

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

  type AuthorDetail {
    _id: ID
    name: String
    username: String
  }

  type Post {
    _id: ID
    content: String
    tags: [String]
    imgUrl: String
    AuthorId: ID
    authorDetail: AuthorDetail
    comments: [Comment]
    likes: [Like]
    createdAt: String
    updatedAt: String
  }

  type Query {
    posts: [Post]
    postById(postId: ID): Post
  }

  type Mutation {
    post(content: String, tags: [String], imgUrl: String): Post
    commentPost(postId: ID, content: String): Comment
    toggleLikePost(postId: ID): Like
  }
`

const postResolver = {
  Query: {
    posts: async (_, __, contextValue) => {
      let user = await contextValue.authentication();

      const postsCache = await redis.get("posts:all")
      if (postsCache) {
        // Ambil file dari cache kalo ada di cache
        return JSON.parse(postsCache)
      }

      let posts = await PostModel.getPosts();
      await redis.set("posts:all", JSON.stringify(posts))
      return posts;
    },
    postById: async (_, {postId}, contextValue) => {
      let user = await contextValue.authentication();

      if (!postId) throw new Error('Post ID cannot be empty');

      let post;
      try {
        post = await PostModel.getPostById(postId);
      } catch (e) {
        console.log(e)
        throw new Error('Post ID not found')
      }
      return post;
    }
  },

  Mutation: {
    post: async (_, {content, tags, imgUrl}, contextValue) => {
      let user = await contextValue.authentication();

      if (!content) throw new Error('Post content is required');

      if (imgUrl && !/https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/.test(imgUrl)) throw new Error('Invalid image url');

      const now = new Date().toISOString();
      let post = {
        content, tags, imgUrl,
        AuthorId: user._id,
        comments: [],
        likes: [],
        createdAt: now,
        updatedAt: now
      };

      let postId = await PostModel.create(post);
      await redis.del("posts:all")

      post._id = postId.insertedId;

      return post;
    },
    commentPost: async (_, {postId, content}, contextValue) => {
      let user = await contextValue.authentication()

      if (!content) throw new Error('Comment cannot be empty');
      
      let postExists = await PostModel.findPostById(postId);

      if (!postExists) throw new Error('Post does not exist');
      
      const now = new Date().toISOString();
      let comment = {
        content,
        username: user.username,
        createdAt: now,
        updatedAt: now,
      }

      let status = await PostModel.commentPost(postId, comment)
      await redis.del('posts:all')

      console.log(status)
      
      if (!status.acknowledged) throw new Error('Post comment failed');

      return comment;
    },
    toggleLikePost: async (_, {postId}, contextValue) => {
      let user = await contextValue.authentication();

      let post = await PostModel.getPostById(postId);
      if (!post) throw new Error('Post does not exist');

      let liked = post.likes.find((like) => like.username === user.username);

      if (liked) {
        let status = await PostModel.delPostLike(postId, liked)
        if (!status.acknowledged) throw new Error('Unlike post failed');
        return liked
        
      } else {
        const now = new Date().toISOString();
        let like = {
          username: user.username,
          createdAt: now,
          updatedAt: now,
        }
  
        let status = await PostModel.addPostLike(postId, like);
        if (!status.acknowledged) throw new Error('Like post failed');
        await redis.del('posts:all')
  
        return like;
      }
    }
  }
}

module.exports = {
  postTypeDefs,
  postResolver
}