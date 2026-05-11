import { Image, StyleSheet, View, Text, useWindowDimensions } from "react-native";
import ProfilePicture from "./ProfilePicture";

export default function PostCard({ postDetail }) {
  const { width, height } = useWindowDimensions();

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
      flexDirection: 'row'
    },
  })

  return (
    <View style={styles.card} >
      <Image style={styles.image} source={{ uri: postDetail?.imgUrl }} />
      <View style={styles.description}>
        <ProfilePicture name={postDetail?.authorDetail?.name} size={50} />
        <Text></Text>
      </View>
    </View>
  )
}