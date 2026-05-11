import { gql } from "@apollo/client";
import { useMutation } from "@apollo/client/react";
import { useContext, useEffect, useState } from "react";
import { Alert, Button, StyleSheet, Text, TextInput, View } from "react-native";
import { getItem, setItem } from "expo-secure-store"
import { AuthContext } from "../contexts/AuthContext";
import { COLORS, FONT_SIZES, FONT_WEIGHTS } from "../config/theme";
import { Link } from "@react-navigation/native";
import { Ionicons } from "@react-native-vector-icons/ionicons";

const LOGIN = gql`
  mutation Login($email: String, $password: String) {
  login(email: $email, password: $password) {
    _id
    access_token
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
      setItem('access_token', response.data.login.access_token)
      setItem('_id', response.data.login._id)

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
      <View style={styles.logoRow}>
        <Ionicons name="logo-youtube" size={36} color={COLORS.primary} />
        <Text style={styles.logoText}>
          Hacktiv<Text style={styles.logoAccent}>Tube</Text>
        </Text>
      </View>
      <Text style={styles.title}>Login</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor={COLORS.textLight}
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor={COLORS.textLight}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <Text style={styles.subtext}>Not a member? <Link screen="Register" style={styles.anchor}>Register</Link> Here</Text>
      <Button onPress={handleLogin} title="Login" color={COLORS.primary} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  title: {
    fontWeight: FONT_WEIGHTS.bold,
    fontSize: FONT_SIZES.xl,
    color: COLORS.text,
    marginBottom: 16,
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 20,
  },
  logoText: {
    color: COLORS.text,
    fontSize: FONT_SIZES.xl,
    fontWeight: FONT_WEIGHTS.bold,
  },
  logoAccent: {
    color: COLORS.primary,
  },
  input: {
    width: "100%",
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 12,
  },
  subtext: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textLight,
    marginVertical: 12,
  },
  anchor: {
    color: COLORS.accent
  },
});