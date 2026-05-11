import { Link, useNavigation } from "@react-navigation/native";
import { useState } from "react";
import { Alert, Button, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { COLORS, FONT_SIZES, FONT_WEIGHTS } from "../config/theme";
import { useMutation } from "@apollo/client/react";
import { gql } from "@apollo/client";
import { Ionicons } from "@react-native-vector-icons/ionicons";

const REGISTER = gql`
  mutation Register($name: String, $username: String, $email: String, $password: String) {
  register(name: $name, username: $username, email: $email, password: $password) {
    _id
    name
    username
    email
  }
}
`

export default function Register() {
  const [name, setName] = useState('')
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [register] = useMutation(REGISTER)
  const navigation = useNavigation()

  const handleRegister = async () => {
    try {
      let user = await register({
        variables: { name, username, email, password }
      })
      Alert.alert('Register Successfull!', `Welcome ${user.name}, please login again`, [
        { text: 'Ok', onPress: () => navigation.navigate('Login') }
      ], { onDismiss: () => navigation.navigate('Login') })
    } catch (e) {
      Alert.alert('Error', e.message)
    }
  }

  return (
    <>
      <View style={styles.container} >
        <View style={styles.logoRow}>
          <Ionicons name="logo-youtube" size={36} color={COLORS.primary} />
          <Text style={styles.logoText}>
            Hacktiv<Text style={styles.logoAccent}>Tube</Text>
          </Text>
        </View>
        <Text style={styles.title}>Register</Text>
        <TextInput
          style={styles.input}
          placeholder="Name"
          placeholderTextColor={COLORS.textLight}
          value={name}
          onChangeText={setName}
        />
        <TextInput
          style={styles.input}
          placeholder="Username"
          placeholderTextColor={COLORS.textLight}
          value={username}
          onChangeText={setUsername}
        />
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
        <Text style={styles.subtext}>Already have an account? <Link screen="Login" style={styles.anchor}>Login</Link> instead</Text>
        <Button title="Register" onPress={handleRegister} color={COLORS.primary} />
      </View>
    </>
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