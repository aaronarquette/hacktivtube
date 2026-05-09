import { gql } from "@apollo/client";
import { useMutation } from "@apollo/client/react";
import { useContext, useEffect, useState } from "react";
import { Alert, Button, StyleSheet, Text, TextInput, View } from "react-native";
import { getItem, setItemAsync } from "expo-secure-store"
import { AuthContext } from "../contexts/AuthContext";
import { COLORS, FONT_SIZES, FONT_WEIGHTS } from "../config/theme";
import { Link } from "@react-navigation/native";

const LOGIN = gql`
  mutation Login($email: String, $password: String) {
  login(email: $email, password: $password) {
    access_token
    message
  }
}
`
const VALIDATE = gql`
  query ValidateToken($token: String) {
  validateToken(token: $token) {
    isValid
  }
}
`

export default function Login() {
  const { setIsSignedIn } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [login] = useMutation(LOGIN);
  const [validate] = useMutation(VALIDATE)

  const handleLogin = async () => {
    try {
      let response = await login({
        variables: { email, password }
      });
      let access_token = response.data.login.access_token
      await setItemAsync('access_token', access_token)

      setIsSignedIn(true)
    } catch (e) {
      Alert.alert(e.message)
    }
  }

  const verifyToken = async () => {
    let token = getItem('access_token');
    if (token) {
      let response = await validate({variables: {token}});
      setIsSignedIn(response?.data.validateToken.isValid);
    }
  }

  useEffect(() => {
    verifyToken();
  }, [])

  return (
    <View style={styles.container} >
      <Text style={styles.title}>Login</Text>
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
      <Text style={styles.subtext}>Not a member? <Link screen="Register" style={styles.anchor}>Register</Link> Here</Text>
      <Button onPress={handleLogin} title="Login" color={COLORS.surface} />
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
  title: {
    fontWeight: FONT_WEIGHTS.bold,
    fontSize: FONT_SIZES.xl
  },
  subtext: {
    fontSize: FONT_SIZES.sm
  },
  anchor: {
    color: COLORS.accent
  },
});