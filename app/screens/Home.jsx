import { ActivityIndicator, Alert, Button, FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import PostCard from "../components/PostCard";
import { gql } from "@apollo/client";
import { useQuery } from '@apollo/client/react'
import { useCallback, useRef, useState } from "react";
import { COLORS, FONT_SIZES } from "../config/theme";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";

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
  const navigation = useNavigation();
  const route = useRoute();
  const lastRefreshKey = useRef(null);
  const [refreshing, setRefreshing] = useState(false);
  const { loading, error, data, refetch } = useQuery(GET_POSTS);

  useFocusEffect(
    useCallback(() => {
      const refreshKey = route?.params?.refreshKey;
      if (refreshKey && refreshKey !== lastRefreshKey.current) {
        lastRefreshKey.current = refreshKey;
        refetch();
      }
    }, [refetch, route?.params?.refreshKey])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);
  if (loading) {
    return (
      <View style={styles.stateContainer}>
        <ActivityIndicator size="large" color={COLORS.text}/>
      </View>
    )
  }
  if (error) {
    return (
      <View style={styles.stateContainer}>
        <Text style={styles.errorText}>Loading Failed</Text>
        <Text>{error.message}</Text>
        <Button onPress={refetch} title="Retry" color={COLORS.primary}/>
      </View>
    )
  }

  return (
    <FlatList
      data={data?.posts}
      renderItem={({ item }) => (
        <PostCard
          postDetail={item}
          onPress={() => navigation.navigate("PostDetail", { postId: item._id, post: item })}
        />
      )}
      keyExtractor={(post, index) => index.toString()}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={COLORS.text}
        />
      }
    />
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.black,
    alignItems: "flex-start",
    justifyContent: "flex-start",
  },
  stateContainer: {
    flex: 1,
    backgroundColor: COLORS.black,
    alignItems: "center",
    justifyContent: "center",
  },
  errorText: {
    color: COLORS.error,
    fontSize: FONT_SIZES.md
  },
});