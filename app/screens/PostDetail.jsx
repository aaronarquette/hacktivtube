import { gql } from "@apollo/client";
import { useMutation, useQuery } from "@apollo/client/react";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { useRoute } from "@react-navigation/native";
import ProfilePicture from "../components/ProfilePicture";
import { COLORS, FONT_SIZES, FONT_WEIGHTS, SPACING } from "../config/theme";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import * as SecureStore from "expo-secure-store";

const GET_POST = gql`
  query PostById($postId: ID) {
    postById(postId: $postId) {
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
      }
      likes {
        username
      }
      createdAt
    }
  }
`;

const GET_POST_LIKES = gql`
  query PostLikes($postId: ID) {
    postById(postId: $postId) {
      _id
      likes {
        username
      }
    }
  }
`;

const TOGGLE_LIKE = gql`
  mutation ToggleLikePost($postId: ID) {
    toggleLikePost(postId: $postId) {
      username
    }
  }
`;

const ADD_COMMENT = gql`
  mutation CommentPost($postId: ID, $content: String) {
    commentPost(postId: $postId, content: $content) {
      content
      username
      createdAt
    }
  }
`;

const GET_USER_BASIC = gql`
  query UserById($userId: String) {
    userById(userId: $userId) {
      _id
      username
    }
  }
`;

export default function PostDetail() {
  const route = useRoute();
  const routePost = route?.params?.post;
  const postId = route?.params?.postId || routePost?._id;
  const [storedUserId, setStoredUserId] = useState(null);
  const [commentText, setCommentText] = useState("");

  const { data, loading, error, refetch } = useQuery(GET_POST, {
    variables: { postId },
    skip: !postId,
  });

  const { data: likesData, refetch: refetchLikes } = useQuery(GET_POST_LIKES, {
    variables: { postId },
    skip: !postId,
    fetchPolicy: "network-only",
  });

  const { data: userData } = useQuery(GET_USER_BASIC, {
    variables: { userId: storedUserId },
    skip: !storedUserId,
    fetchPolicy: "network-only",
  });

  const [toggleLike, { loading: liking }] = useMutation(TOGGLE_LIKE);
  const [addComment, { loading: commenting }] = useMutation(ADD_COMMENT);

  const postFromQuery = Array.isArray(data?.postById)
    ? data?.postById?.[0]
    : data?.postById;
  const post = postFromQuery || routePost;

  const comments = useMemo(() => post?.comments ?? [], [post]);
  const likesRaw = likesData?.postById;
  const likesPost = Array.isArray(likesRaw) ? likesRaw[0] : likesRaw?.[0] || likesRaw;
  const likes = likesPost?.likes ?? post?.likes ?? [];
  const tags = post?.tags ?? [];
  const currentUsername = Array.isArray(userData?.userById)
    ? userData?.userById?.[0]?.username
    : userData?.userById?.username;
  const isLiked = currentUsername
    ? likes.some((like) => like.username === currentUsername)
    : false;

  useEffect(() => {
    const loadStoredUserId = async () => {
      const savedUserId = await SecureStore.getItemAsync("_id");
      if (savedUserId) setStoredUserId(savedUserId);
    };
    loadStoredUserId();
  }, []);

  const handleToggleLike = async () => {
    if (!postId) return;
    await toggleLike({ variables: { postId } });
    refetchLikes({ postId });
  };

  const handleAddComment = async () => {
    const trimmed = commentText.trim();
    if (!trimmed || !postId) return;
    await addComment({ variables: { postId, content: trimmed } });
    setCommentText("");
    refetch({ postId });
  };

  if (!postId) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Post not found.</Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={COLORS.text} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error.message}</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={comments}
      keyExtractor={(item, index) => `${item.username}-${index}`}
      contentContainerStyle={styles.container}
      ListHeaderComponent={
        <View>
          <Image
            style={styles.image}
            source={{ uri: post?.imgUrl }}
          />
          <View style={styles.header}>
            <ProfilePicture name={post?.authorDetail?.name} size={52} />
            <View style={styles.headerText}>
              <Text style={styles.name}>{post?.authorDetail?.name}</Text>
              <Text style={styles.username}>@{post?.authorDetail?.username}</Text>
            </View>
          </View>
          <Text style={styles.content}>{post?.content}</Text>
          {tags.length > 0 && (
            <View style={styles.tagRow}>
              {tags.map((tag) => (
                <Text style={styles.tag} key={tag}>{tag}</Text>
              ))}
            </View>
          )}
          <View style={styles.metaRow}>
            <Text style={styles.metaText}>{likes.length} likes</Text>
            <Text style={styles.metaText}>{comments.length} comments</Text>
          </View>
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.likeButton}
              onPress={handleToggleLike}
              disabled={liking}
            >
              <Ionicons
                name={isLiked ? "heart" : "heart-outline"}
                color={isLiked ? COLORS.primary : COLORS.textLight}
                size={22}
              />
            </TouchableOpacity>
          </View>
          <View style={styles.commentComposer}>
            <TextInput
              style={styles.commentInput}
              placeholder="Add a comment"
              placeholderTextColor={COLORS.textLight}
              value={commentText}
              onChangeText={setCommentText}
            />
            <TouchableOpacity
              style={styles.commentButton}
              onPress={handleAddComment}
              disabled={commenting}
            >
              <Text style={styles.commentButtonText}>
                {commenting ? "Posting..." : "Post"}
              </Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.sectionTitle}>Comments</Text>
        </View>
      }
      renderItem={({ item }) => (
        <View style={styles.commentRow}>
          <ProfilePicture name={item.username} size={40} />
          <View style={styles.commentText}>
            <Text style={styles.commentAuthor}>@{item.username}</Text>
            <Text style={styles.commentContent}>{item.content}</Text>
          </View>
        </View>
      )}
      ListEmptyComponent={
        <Text style={styles.emptyText}>No comments yet.</Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.black,
    paddingBottom: SPACING.xxl,
  },
  image: {
    width: "100%",
    height: 320,
    resizeMode: "cover",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
  },
  headerText: {
    flex: 1,
  },
  name: {
    color: COLORS.text,
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
  },
  username: {
    color: COLORS.textLight,
    fontSize: FONT_SIZES.sm,
  },
  content: {
    color: COLORS.text,
    fontSize: FONT_SIZES.md,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
    paddingTop: SPACING.md,
  },
  tag: {
    color: COLORS.accent,
    fontSize: FONT_SIZES.sm,
  },
  metaRow: {
    flexDirection: "row",
    gap: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  actionsRow: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  likeButton: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    alignItems: "center",
    alignSelf: "flex-start",
  },
  commentComposer: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  commentInput: {
    flex: 1,
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    borderRadius: 12,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  commentButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  commentButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.semibold,
  },
  metaText: {
    color: COLORS.textLight,
    fontSize: FONT_SIZES.sm,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.bold,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.sm,
  },
  commentRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
    borderRadius: 14,
    padding: SPACING.sm,
  },
  commentText: {
    flex: 1,
  },
  commentAuthor: {
    color: COLORS.textLight,
    fontSize: FONT_SIZES.sm,
  },
  commentContent: {
    color: COLORS.text,
    fontSize: FONT_SIZES.md,
  },
  emptyText: {
    color: COLORS.textLight,
    fontSize: FONT_SIZES.sm,
    paddingHorizontal: SPACING.lg,
  },
  center: {
    flex: 1,
    backgroundColor: COLORS.black,
    alignItems: "center",
    justifyContent: "center",
  },
  errorText: {
    color: COLORS.error,
    fontSize: FONT_SIZES.sm,
  },
});