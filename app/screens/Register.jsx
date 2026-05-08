import { Link } from "@react-navigation/native";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function Register() {
  return (
    <>
      <View style={styles.container} >
        <Text>Register Screen</Text>
        <Link screen="HomeTab">Login</Link>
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