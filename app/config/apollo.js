import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";

export const client = new ApolloClient({
  link: new HttpLink({ uri: "http://192.168.240.1:4000/"}),
  cache: new InMemoryCache(),
})

