import { Image, StyleSheet, Text, View } from "react-native";
import { BORDER_RADIUS, COLORS, FONT_WEIGHTS, PROFILE_COLORS, SPACING } from "../config/theme";

export default function ProfilePicture({ name, size }) {
  return (
    <>
      <View style={{
        borderRadius: BORDER_RADIUS.round,
        backgroundColor: PROFILE_COLORS[name?.length % 20],
        justifyContent: "center",
        alignItems: "center",
        height: size,
        width: size,
        overflow: 'hidden',
        margin: SPACING.md
      }}>
        <Text style={{
          fontWeight: 460,
          fontSize: size * 0.62,
          textAlign: "center",
          includeFontPadding: false,
          textAlignVertical: "center",
        }}>
          {name?.[0].toUpperCase()}
        </Text>
      </View>
    </>
  )
}
