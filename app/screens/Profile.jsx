import { gql } from "@apollo/client";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useApolloClient } from '@apollo/client/react'
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import PostCard from "../components/PostCard";
import ProfilePicture from "../components/ProfilePicture";
import { COLORS, FONT_SIZES, FONT_WEIGHTS, SPACING } from "../config/theme";
import * as SecureStore from "expo-secure-store";

const GET_USER = gql`
  query UserById($userId: String) {
    userById(userId: $userId) {
      _id
      name
      username
      email
      follower {
        FollowerId
        FollowingId
      }
      following {
        FollowerId
      }
    }
  }
`;

const GET_USER_BASIC = gql`
  query UserById($userId: String) {
    userById(userId: $userId) {
      _id
      name
      username
      email
    }
  }
`;

const GET_POSTS = gql`
  query Posts {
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
    }
  }
`;

const GET_FOLLOW_COUNTS = gql`
  query UserFollowCounts($userId: String) {
    userById(userId: $userId) {
      _id
      follower {
        FollowerId
      }
      following {
        FollowingId
      }
    }
  }
`;

const TOGGLE_FOLLOW = gql`
  mutation ToggleFollow($FollowingId: ID) {
    toggleFollow(FollowingId: $FollowingId) {
      FollowingId
      FollowerId
    }
  }
`;

export default function Profile() {
  const navigation = useNavigation();
  const route = useRoute();
  const apolloClient = useApolloClient();
  const [storedUserId, setStoredUserId] = useState(null);
  const [activeTab, setActiveTab] = useState("posts");
  const [followerUsers, setFollowerUsers] = useState([]);
  const [followingUsers, setFollowingUsers] = useState([]);
  const [localIsFollowing, setLocalIsFollowing] = useState(false);
  const [followPending, setFollowPending] = useState(false);
  const [toggleFollow, { loading: followLoading }] = useMutation(TOGGLE_FOLLOW);

  const routeUser = route?.params?.user;

  useEffect(() => {
    const loadStoredUserId = async () => {
      const savedUserId = await SecureStore.getItemAsync("_id");
      if (savedUserId) setStoredUserId(savedUserId);
    };
    loadStoredUserId();
  }, []);

  const userId = route?.params?.userId || routeUser?._id || storedUserId;

  const {
    data: userData,
    loading: userLoading,
    error: userError,
    refetch: refetchUser,
  } = useQuery(GET_USER, {
    variables: { userId },
    skip: !userId,
    fetchPolicy: "network-only",
  });

  const {
    data: postsData,
    loading: postsLoading,
    error: postsError,
  } = useQuery(GET_POSTS, {
    skip: !userId,
  });

  const {
    data: followCountsData,
    refetch: refetchFollowCounts,
  } = useQuery(GET_FOLLOW_COUNTS, {
    variables: { userId },
    skip: !userId,
    fetchPolicy: "network-only",
  });

  const rawUser = userData?.userById;
  const profileFromQuery = Array.isArray(rawUser)
    ? rawUser[0]
    : rawUser?.[0] || rawUser;
  const profile = profileFromQuery || routeUser || {};
  const isSelf = storedUserId && profile?._id
    ? String(storedUserId) === String(profile._id)
    : false;
  const headerName =
    profileFromQuery?.name ||
    routeUser?.name ||
    profileFromQuery?.username ||
    routeUser?.username ||
    "Unknown";
  const headerUsername = profileFromQuery?.username || routeUser?.username || "unknown";
  const followerEdges = profile?.follower ?? [];
  const followingEdges = profile?.following ?? [];
  const isFollowing = useMemo(() => {
    if (!storedUserId) return false;
    return followerEdges.some((edge) => String(edge?.FollowerId) === String(storedUserId));
  }, [followerEdges, storedUserId]);

  useEffect(() => {
    if (followPending) return;
    setLocalIsFollowing(isFollowing);
  }, [followPending, isFollowing]);

  useEffect(() => {
    setLocalIsFollowing(isFollowing);
  }, [isFollowing]);

  const userPosts = useMemo(() => {
    if (!userId) return [];
    return (postsData?.posts ?? []).filter(
      (post) => String(post.AuthorId) === String(userId)
    );
  }, [postsData, userId]);

  const followerIds = useMemo(() => {
    return followerEdges
      .map((edge) => edge?.FollowerId || edge?.FollowingId)
      .filter(Boolean);
  }, [followerEdges]);

  const followingIds = useMemo(() => {
    return followingEdges
      .map((edge) => edge?.FollowingId || edge?.FollowerId)
      .filter(Boolean);
  }, [followingEdges]);

  const followCountsRaw = followCountsData?.userById;
  const followCountsProfile = Array.isArray(followCountsRaw)
    ? followCountsRaw[0]
    : followCountsRaw?.[0] || followCountsRaw;
  const followerCount = followCountsProfile?.follower?.length ?? followerUsers.length;
  const followingCount = followCountsProfile?.following?.length ?? followingUsers.length;

  useEffect(() => {
    if (!storedUserId) return;
    if (route?.params?.userId || routeUser?._id) return;
    refetchUser({ userId: storedUserId });
  }, [refetchUser, route?.params?.userId, routeUser?._id, storedUserId]);

  const handleToggleFollow = async () => {
    if (!profileFromQuery?._id || isSelf) return;
    const currentValue = localIsFollowing;
    const nextValue = !currentValue;
    const startTime = Date.now();
    setFollowPending(true);
    let success = true;
    try {
      await toggleFollow({ variables: { FollowingId: profileFromQuery._id } });
      await refetchFollowCounts({ userId: profileFromQuery._id });
    } catch (e) {
      success = false;
    }
    const elapsed = Date.now() - startTime;
    const remaining = Math.max(1000 - elapsed, 0);
    setTimeout(() => {
      setLocalIsFollowing(success ? nextValue : currentValue);
      setFollowPending(false);
    }, remaining);
    }

  useEffect(() => {
    const fetchUsersByIds = async (ids) => {
      if (!ids.length) return [];
      const uniqueIds = Array.from(new Set(ids.map((id) => String(id))));
      const results = await Promise.all(
        uniqueIds.map(async (id) => {
          try {
            const response = await apolloClient.query({
              query: GET_USER_BASIC,
              variables: { userId: id },
              fetchPolicy: "network-only",
            });
            const user = response?.data?.userById;
            return Array.isArray(user) ? user[0] : user;
          } catch (e) {
            return null;
          }
        })
      );
      return results.filter(Boolean);
    };

    const loadFollowLists = async () => {
      const [followersList, followingList] = await Promise.all([
        fetchUsersByIds(followerIds),
        fetchUsersByIds(followingIds),
      ]);

      setFollowerUsers(followersList);
      setFollowingUsers(followingList);
    };

    loadFollowLists();
  }, [apolloClient, followerIds, followingIds]);

  const listData = useMemo(() => {
    if (activeTab === "followers") return followerUsers;
    if (activeTab === "following") return followingUsers;
    return userPosts;
  }, [activeTab, followerUsers, followingUsers, userPosts]);

  const emptyLabel = useMemo(() => {
    if (activeTab === "followers") return "No followers yet.";
    if (activeTab === "following") return "Not following anyone yet.";
    return "No posts yet.";
  }, [activeTab]);

  if (!userId) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>No profile selected</Text>
        <Text style={styles.emptyText}>
          Search for a user to view their profile.
        </Text>
        <TouchableOpacity
          style={styles.emptyButton}
          onPress={() => navigation.navigate("Search")}
        >
          <Text style={styles.emptyButtonText}>Go to Search</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if ((userLoading || postsLoading) && !followPending) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={COLORS.text} />
      </View>
    );
  }

  if (userError || postsError) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>
          {userError?.message || postsError?.message}
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={listData}
      keyExtractor={(item, index) => item?._id || `${activeTab}-${index}`}
      contentContainerStyle={styles.container}
      ListHeaderComponent={
        <View>
          <View style={styles.header}>
            <ProfilePicture name={headerName} size={72} />
            <View style={styles.headerText}>
              <Text style={styles.name}>{headerName}</Text>
              <Text style={styles.username}>@{headerUsername}</Text>
              <Text style={styles.email}>{profile?.email}</Text>
            </View>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.statBlock}>
              <Text style={styles.statValue}>{userPosts.length}</Text>
              <Text style={styles.statLabel}>Posts</Text>
            </View>
            <View style={styles.statBlock}>
              <Text style={styles.statValue}>{followerCount}</Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>
            <View style={styles.statBlock}>
              <Text style={styles.statValue}>{followingCount}</Text>
              <Text style={styles.statLabel}>Following</Text>
            </View>
          </View>
          {!isSelf && profileFromQuery?._id && (
            <View style={styles.followButtonRow}>
              <TouchableOpacity
                style={[
                  styles.followButton,
                  localIsFollowing && styles.followButtonActive,
                  (followLoading || followPending) && styles.followButtonLoading,
                ]}
                onPress={handleToggleFollow}
                disabled={followLoading || followPending}
              >
                <Text style={[
                  styles.followButtonText,
                  (followLoading || followPending) && styles.followButtonTextLoading,
                ]}>
                  {followLoading || followPending ? "Loading..." : localIsFollowing ? "Unfollow" : "Follow"}
                </Text>
              </TouchableOpacity>
            </View>
          )}
          <View style={styles.tabs}>
            <TouchableOpacity
              style={[styles.tabButton, activeTab === "posts" && styles.tabButtonActive]}
              onPress={() => setActiveTab("posts")}
            >
              <Text style={[styles.tabText, activeTab === "posts" && styles.tabTextActive]}>Posts</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabButton, activeTab === "followers" && styles.tabButtonActive]}
              onPress={() => setActiveTab("followers")}
            >
              <Text style={[styles.tabText, activeTab === "followers" && styles.tabTextActive]}>Followers</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabButton, activeTab === "following" && styles.tabButtonActive]}
              onPress={() => setActiveTab("following")}
            >
              <Text style={[styles.tabText, activeTab === "following" && styles.tabTextActive]}>Following</Text>
            </TouchableOpacity>
          </View>
        </View>
      }
      renderItem={({ item }) => (
        activeTab === "posts" ? (
          <PostCard
            postDetail={item}
            onPress={() => navigation.navigate("PostDetail", { postId: item._id, post: item })}
          />
        ) : (
          <TouchableOpacity
            style={styles.userRow}
            onPress={() => {
              const params = { userId: item._id, user: item };
              const parentNavigation = navigation.getParent();
              if (parentNavigation) {
                parentNavigation.navigate("Profile", params);
                return;
              }
              navigation.navigate("Profile", params);
            }}
          >
            <ProfilePicture name={item?.name || item?.username || "Unknown"} size={48} />
            <View style={styles.userText}>
              <Text style={styles.userName}>{item?.name || item?.username || "Unknown"}</Text>
              <Text style={styles.userHandle}>@{item?.username || "unknown"}</Text>
            </View>
          </TouchableOpacity>
        )
      )}
      ListEmptyComponent={
        <View style={styles.emptyListContainer}>
          <Text style={styles.emptyListText}>{emptyLabel}</Text>
        </View>
      }
    />
  );
}



const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.black,
    paddingBottom: SPACING.xxl,
    flexGrow: 1,
  },
  header: {
    backgroundColor: COLORS.surface,
    margin: SPACING.lg,
    borderRadius: 18,
    padding: SPACING.lg,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  headerText: {
    flex: 1,
  },
  name: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.text,
    fontWeight: FONT_WEIGHTS.bold,
  },
  username: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textLight,
  },
  email: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textLight,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
  },
  statBlock: {
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.text,
    fontWeight: FONT_WEIGHTS.bold,
  },
  statLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textLight,
  },
  tabs: {
    flexDirection: "row",
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    marginBottom: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: SPACING.xs,
  },
  followButtonRow: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },
  followButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: SPACING.sm,
    alignItems: "center",
  },
  followButtonActive: {
    backgroundColor: COLORS.surfaceLight,
  },
  followButtonLoading: {
    backgroundColor: COLORS.surfaceLight,
    opacity: 0.7,
  },
  followButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.semibold,
  },
  followButtonTextLoading: {
    color: COLORS.textLight,
  },
  tabButton: {
    flex: 1,
    paddingVertical: SPACING.sm,
    borderRadius: 12,
    alignItems: "center",
  },
  tabButtonActive: {
    backgroundColor: COLORS.surfaceLight,
  },
  tabText: {
    color: COLORS.textLight,
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.medium,
  },
  tabTextActive: {
    color: COLORS.text,
  },
  userRow: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  userText: {
    flex: 1,
  },
  userName: {
    color: COLORS.text,
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.semibold,
  },
  userHandle: {
    color: COLORS.textLight,
    fontSize: FONT_SIZES.sm,
  },
  emptyListText: {
    color: COLORS.textLight,
    fontSize: FONT_SIZES.sm,
    textAlign: "center",
    paddingHorizontal: SPACING.lg,
  },
  emptyListContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.black,
    alignItems: "center",
    justifyContent: "center",
  },
  errorText: {
    color: COLORS.error,
    fontSize: FONT_SIZES.sm,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: COLORS.black,
    alignItems: "center",
    justifyContent: "center",
    padding: SPACING.lg,
  },
  emptyTitle: {
    fontSize: FONT_SIZES.lg,
    color: COLORS.text,
    fontWeight: FONT_WEIGHTS.bold,
  },
  emptyText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textLight,
    marginTop: SPACING.sm,
    textAlign: "center",
  },
  emptyButton: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: 12,
  },
  emptyButtonText: {
    color: COLORS.white,
    fontWeight: FONT_WEIGHTS.semibold,
  },
});