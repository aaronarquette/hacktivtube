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
    updateAt: String
  }

  type Query {
    posts: [Post]
  }

  type Mutation {
    addPost(content: String, tags: [String], imgUrl: String, AuthorId: String, createdAt: String, updatedAt: String): Post
  }
`

const postResolver = {
  Query: {
    posts: async (_, args) => {

    }
  },

  Mutation: {
    addPost: async (_, args) => {

    }
  }
}

module.exports = {
  postTypeDefs,
  postResolver
}