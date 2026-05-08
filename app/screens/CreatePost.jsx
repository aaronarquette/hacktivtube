import { StyleSheet, Text, View } from "react-native";

export default function CreatePost() {
  return (
    <>
      <View style={styles.container} >
        <Text>Create Post Screen</Text>
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});