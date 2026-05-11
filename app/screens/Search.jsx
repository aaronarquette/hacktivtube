import { gql } from "@apollo/client";
import { useLazyQuery } from '@apollo/client/react'
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import ProfilePicture from "../components/ProfilePicture";
import { COLORS, FONT_SIZES, FONT_WEIGHTS, SPACING } from "../config/theme";

const SEARCH_USER = gql`
  query SearchUser($name: String) {
    searchUser(name: $name) {
      _id
      name
      username
      email
    }
  }
`;

export default function Search() {
  const navigation = useNavigation();
  const [keyword, setKeyword] = useState("");
  const [searchUser, { data, loading, error, called }] = useLazyQuery(SEARCH_USER, {
    fetchPolicy: "network-only",
  });

  const results = useMemo(() => data?.searchUser ?? [], [data]);

  const handleSearch = () => {
    const trimmed = keyword.trim();
    if (!trimmed) return;
    searchUser({ variables: { name: trimmed } });
  };

  const handleOpenProfile = (user) => {
    const params = { userId: user._id, user };
    const parentNavigation = navigation.getParent();
    if (parentNavigation) {
      parentNavigation.navigate("Profile", params);
      return;
    }
    navigation.navigate("Profile", params);
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <TextInput
          style={styles.input}
          placeholder="Search by name or username"
          placeholderTextColor={COLORS.textLight}
          value={keyword}
          onChangeText={setKeyword}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
        <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
          <Text style={styles.searchButtonText}>Search</Text>
        </TouchableOpacity>
      </View>

      {loading && (
        <View style={styles.status}>
          <ActivityIndicator color={COLORS.text} />
        </View>
      )}

      {error && (
        <View style={styles.status}>
          <Text style={styles.errorText}>{error.message}</Text>
        </View>
      )}

      {!loading && called && results.length === 0 && !error && (
        <View style={styles.status}>
          <Text style={styles.emptyText}>No users found.</Text>
        </View>
      )}

      <FlatList
        data={results}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.resultRow}
            onPress={() => handleOpenProfile(item)}
          >
            <ProfilePicture name={item.name} size={48} />
            <View style={styles.resultText}>
              <Text style={styles.resultName}>{item.name}</Text>
              <Text style={styles.resultUsername}>@{item.username}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black,
    padding: SPACING.lg,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  input: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.surface,
    color: COLORS.text,
  },
  searchButton: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: COLORS.primary,
    borderRadius: 10,
  },
  searchButtonText: {
    color: COLORS.white,
    fontWeight: FONT_WEIGHTS.semibold,
  },
  list: {
    gap: SPACING.sm,
    paddingBottom: SPACING.xl,
  },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  resultText: {
    flex: 1,
  },
  resultName: {
    color: COLORS.text,
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.semibold,
  },
  resultUsername: {
    color: COLORS.textLight,
    fontSize: FONT_SIZES.sm,
  },
  status: {
    paddingVertical: SPACING.md,
  },
  errorText: {
    color: COLORS.error,
    fontSize: FONT_SIZES.sm,
  },
  emptyText: {
    color: COLORS.textLight,
    fontSize: FONT_SIZES.sm,
  },
});