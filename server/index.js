require('dotenv').config()
const { ApolloServer } = require("@apollo/server")
const { startStandaloneServer } = require('@apollo/server/standalone')
const { userTypeDefs, userResolver } = require('./schemas/user')
const context = require('./helpers/context')
const { postTypeDefs, postResolver } = require('./schemas/post')
const { followTypeDefs, followResolver } = require('./schemas/follow')

const typeDefs = [userTypeDefs, postTypeDefs, followTypeDefs]
const resolvers = [userResolver, postResolver, followResolver]

const server = new ApolloServer({
  typeDefs, 
  resolvers, 
  introspection: true
});

async function startServer() {
  // startStandaloneServer(server, {listen: {port?: Number}, context?: ({req, res}) => {return OBJECT isi method yg bisa dipanggil sama contextValue}})
  // context: option dari fungsi startStandaloneServer. pake arrow function
  // return dari arrow function context bisa diakses di semua resolver pake parameter contextValue dari arrow functionnya
  const {url} = await startStandaloneServer(server, {
    listen: {
      port: process.env.PORT,
      // adds host if and only if the env variable "HOST" exists
      ...(process.env.HOST && {host: process.env.HOST})
    },
    context
  })
  console.log(`My Social Media App listening in ${url}`)
}

startServer();