import { gql } from "@apollo/client";
import { useMutation } from "@apollo/client/react";
import { useContext, useState } from "react";
import { Alert, StyleSheet, Text, TextInput, View } from "react-native";
import { setItemAsync } from "expo-secure-store"
import { AuthContext } from "../contexts/AuthContext";

const LOGIN = gql`
  mutation Login($email: String, $password: String) {
  login(email: $email, password: $password) {
    access_token
    message
  }
}
`

export default function Login() {
  const { setIsSignedIn } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [login] = useMutation(LOGIN);

  const handleLogin = async () => {
    try {
      let response = await login({
        variables: { email, password }
      });
      let token = response.data.login.access_token
      await setItemAsync('access_token', access_token)

      setIsSignedIn(true)
    } catch (e) {
      Alert.alert(e.message)
    }
  }

  return (
    <View style={styles.container} >
      <Text>Login</Text>
      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
    </View>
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