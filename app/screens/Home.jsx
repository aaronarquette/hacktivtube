import { ActivityIndicator, Alert, Button, FlatList, StyleSheet, Text, View } from "react-native";
import PostCard from "../components/PostCard";
import { gql } from "@apollo/client";
import { useQuery } from '@apollo/client/react'
import { useEffect, useState } from "react";
import { COLORS, FONT_SIZES } from "../config/theme";

const GET_POSTS = gql`
  query Posts {
  posts {
    _id
    tags
    imgUrl
    AuthorId
    likes {
      username
    }
    createdAt
    updatedAt
    content
  }
}
`

export default function Home() {
  const { loading, error, data, refetch } = await useQuery(GET_POSTS);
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
        <Button onPress={refetch} title="Retry" color={COLORS.surface}/>
      </View>
    )
  }

  return (
    <FlatList
      data={data?.posts}
      renderItem={({ post, index }) => (
        <PostCard postDetail={post} />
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
    padding: 8,
    gap: 8,
  },
  errorText: {
    color: COLORS.error,
    fontSize: FONT_SIZES.md
  },
});