import { Link, useNavigation } from "@react-navigation/native";
import { useState } from "react";
import { Alert, Button, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { COLORS, FONT_SIZES, FONT_WEIGHTS } from "../config/theme";
import { useMutation } from "@apollo/client/react";
import { gql } from "@apollo/client";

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
        <Text style={styles.title}>Register</Text>
        <TextInput
          placeholder="Name"
          value={name}
          onChangeText={setName}
        />
        <TextInput
          placeholder="Username"
          value={username}
          onChangeText={setUsername}
        />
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
        <Text style={styles.subtext}>Already have an account? <Link screen="Login" style={styles.anchor}>Login</Link> instead</Text>
        <Button title="Register" onPress={handleRegister} color={COLORS.surface} />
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