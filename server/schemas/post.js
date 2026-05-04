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
    content: String
    tags: [String]
    imgUrl: String
    AuthorId: ObjectId
    comments: [Comment]
    likes: [Like]
    createdAt: String
    updateAt: String
  }

  type Query {
    posts: [Post]
  }

  type Mutation {
    addPost(): Post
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