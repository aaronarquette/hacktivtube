require('dotenv').config()
const { ApolloServer } = require("@apollo/server")
const { startStandaloneServer } = require('@apollo/server/standalone')
const { userTypeDefs, userResolver } = require('./schemas/user')

const typeDefs = [userTypeDefs]
const resolvers = [userResolver]

const server = new ApolloServer({typeDefs, resolvers});

async function startServer() {
  const {url} = await startStandaloneServer(server, {
    listen: {port: process.env.PORT}
  })
  console.log(`My Social Media App listening in http://localhost:${process.env.PORT}`)
}

startServer();