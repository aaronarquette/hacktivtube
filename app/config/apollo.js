import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";
import { SetContextLink } from '@apollo/client/link/context'
import { getItem } from "expo-secure-store";

const httpLink = new HttpLink({ uri: "https://hacktivtube.aarquette.my.id" })

const authLink = new SetContextLink(({headers}) => {
  const token = getItem("access_token")
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : "",
    },
  };
})

export const client = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache(),
})

