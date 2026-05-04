require('dotenv').config()
const { ApolloServer } = require("@apollo/server")
const { startStandaloneServer } = require('@apollo/server/standalone')

const typeDefs = []
const resolvers = []

const server = new ApolloServer({typeDefs, resolvers});

async function startServer() {
  const {url} = await startStandaloneServer(server, {
    listen: {port: process.env.PORT}
  })
  console.log(`My Social Media App listening in http://localhost:${process.env.PORT}`)
}

startServer();