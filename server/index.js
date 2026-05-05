require('dotenv').config()
const { ApolloServer } = require("@apollo/server")
const { startStandaloneServer } = require('@apollo/server/standalone')
const { userTypeDefs, userResolver } = require('./schemas/user')
const { postTypeDefs, postResolver } = require('./schemas/post')

const typeDefs = [userTypeDefs, postTypeDefs]
const resolvers = [userResolver, postResolver]

const server = new ApolloServer({typeDefs, resolvers});

async function startServer() {
  const {url} = await startStandaloneServer(server, {
    listen: {port: process.env.PORT},
  })
  console.log(`My Social Media App listening in ${url}`)
}

startServer();