import { ActivityIndicator, Alert, Button, FlatList, StyleSheet, Text, View } from "react-native";
import PostCard from "../components/PostCard";
import { gql } from "@apollo/client";
import { useQuery } from '@apollo/client/react'
import { useEffect, useState } from "react";
import { COLORS, FONT_SIZES } from "../config/theme";

const GET_POSTS = gql`
  query AuthorDetail {
  posts {
    _id
    content
    tags
    imgUrl
    AuthorId
    authorDetail {
      _id
      name
      username
    }
    comments {
      content
      username
      createdAt
      updatedAt
    }
    likes {
      username
    }
    createdAt
    updatedAt
  }
}
`

export default function Home() {
  const { loading, error, data, refetch } = useQuery(GET_POSTS);
  if (loading) {
    return (
      <View >
        <ActivityIndicator size="large" color={COLORS.text}/>
      </View>
    )
  }
  if (error) {
    return (
      <View >
        <Text style={styles.errorText}>Loading Failed</Text>
        <Text>{error.message}</Text>
        <Button onPress={refetch} title="Retry" color={COLORS.surface}/>
      </View>
    )
  }

  return (
    <FlatList
      data={data?.posts}
      renderItem={({ item }) => (
        <PostCard postDetail={item} />
      )}
      keyExtractor={(post, index) => index.toString()}
      contentContainerStyle={styles.container}
    />
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    alignItems: "flex-start",
    justifyContent: "flex-start",
  },
  errorText: {
    color: COLORS.error,
    fontSize: FONT_SIZES.md
  },
});