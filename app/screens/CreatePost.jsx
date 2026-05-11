import { gql } from "@apollo/client";
import { useMutation } from "@apollo/client/react";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { COLORS, FONT_SIZES, FONT_WEIGHTS, SPACING } from "../config/theme";

const CREATE_POST = gql`
  mutation CreatePost($content: String, $tags: [String], $imgUrl: String) {
    post(content: $content, tags: $tags, imgUrl: $imgUrl) {
      _id
      content
      tags
      imgUrl
    }
  }
`;

export default function CreatePost() {
  const navigation = useNavigation();
  const [content, setContent] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [imgUrl, setImgUrl] = useState("");
  const [createPost, { loading }] = useMutation(CREATE_POST);

  const handleSubmit = async () => {
    const trimmedContent = content.trim();
    if (!trimmedContent) {
      Alert.alert("Missing content", "Please write something for your post.");
      return;
    }

    const tags = tagsText
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    try {
      await createPost({
        variables: {
          content: trimmedContent,
          tags: tags.length ? tags : null,
          imgUrl: imgUrl.trim() || null,
        }
      });
      setContent("");
      setTagsText("");
      setImgUrl("");
      navigation.navigate("Home", { refreshKey: Date.now() });
      Alert.alert("Post created", "Your post is live.");
    } catch (e) {
      Alert.alert("Create failed", e.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Create Post</Text>
      <Text style={styles.label}>Caption</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="Write a caption..."
        placeholderTextColor={COLORS.textLight}
        value={content}
        onChangeText={setContent}
        multiline
      />

      <Text style={styles.label}>Tags</Text>
      <TextInput
        style={styles.input}
        placeholder="#hacktivtube, #photo"
        placeholderTextColor={COLORS.textLight}
        value={tagsText}
        onChangeText={setTagsText}
      />

      <Text style={styles.label}>Image URL</Text>
      <TextInput
        style={styles.input}
        placeholder="https://..."
        placeholderTextColor={COLORS.textLight}
        value={imgUrl}
        onChangeText={setImgUrl}
        autoCapitalize="none"
      />

      <TouchableOpacity
        style={[styles.submitButton, loading && styles.submitButtonDisabled]}
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={COLORS.white} />
        ) : (
          <Text style={styles.submitButtonText}>Post</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black,
    padding: SPACING.lg,
  },
  title: {
    color: COLORS.text,
    fontSize: FONT_SIZES.xl,
    fontWeight: FONT_WEIGHTS.bold,
    marginBottom: SPACING.lg,
  },
  label: {
    color: COLORS.textLight,
    fontSize: FONT_SIZES.sm,
    marginBottom: SPACING.xs,
  },
  input: {
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    borderRadius: 12,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.md,
  },
  multiline: {
    minHeight: 120,
    textAlignVertical: "top",
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: SPACING.sm,
    alignItems: "center",
    marginTop: SPACING.sm,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.semibold,
  },
});