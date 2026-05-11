import { Image, StyleSheet, TouchableOpacity, View, Text, useWindowDimensions } from "react-native";
import { useMemo, useState } from "react";
import ProfilePicture from "./ProfilePicture";
import { COLORS, FONT_SIZES, FONT_WEIGHTS, SPACING } from "../config/theme";

export default function PostCard({ postDetail, onPress }) {
  const { width, height } = useWindowDimensions();
  const [imageError, setImageError] = useState(false);
  const fallbackUri = "https://picsum.photos/seed/hacktivtube/900/1600";

  const imageUri = useMemo(() => {
    if (!postDetail?.imgUrl) return null;
    if (typeof postDetail.imgUrl !== "string") return null;
    if (!postDetail.imgUrl.startsWith("http")) return null;
    return postDetail.imgUrl;
  }, [postDetail?.imgUrl]);

  const styles = StyleSheet.create({
    card: {
      width: '100%',
      overflow: 'hidden',
    },
    image: {
      // backgroundColor: 'red',
      width: width,
      height: width * 9 / 16,
      resizeMode: 'cover'
    },
    description: {
      width: width,
      height: 100,
      alignItems: 'center',
      flexDirection: 'row',
      paddingHorizontal: SPACING.md,
      backgroundColor: COLORS.black,
    },
    authorText: {
      flex: 1,
    },
    name: {
      fontSize: FONT_SIZES.md,
      fontWeight: FONT_WEIGHTS.semibold,
      color: COLORS.text,
    },
    username: {
      fontSize: FONT_SIZES.sm,
      color: COLORS.textLight,
    },
  })

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <Image
        style={styles.image}
        source={{ uri: imageError || !imageUri ? fallbackUri : imageUri }}
        onError={() => setImageError(true)}
      />
      <View style={styles.description}>
        <ProfilePicture name={postDetail?.authorDetail?.name} size={50} />
        <View style={styles.authorText}>
          <Text style={styles.name}>{postDetail?.authorDetail?.name || "Unknown"}</Text>
          <Text style={styles.username}>@{postDetail?.authorDetail?.username || "unknown"}</Text>
        </View>
      </View>
    </TouchableOpacity>
  )
}