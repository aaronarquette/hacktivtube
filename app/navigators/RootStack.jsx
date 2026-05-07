import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Register from "../screens/Register";
import Login from "../screens/Login";
import PostDetail from "../screens/PostDetail";
import CreatePost from "../screens/CreatePost";
import Profile from "../screens/Profile"
import TabNavigator from "../navigators/TabNavigator";

const Stack = createNativeStackNavigator()

export default function RootStack() {
  // Ini buat view yang ngestack, jadi gak termasuk buat view yg ada bottom tabnya. Buat views yang ada di tab, pake TabNavigator

  return (
    <>
      <Stack.Navigator screenOptions={{
        headerStyle: {
          backgroundColor: "white",
        },
        headerTintColor: "#fff",
        headerTitleStyle: {
          fontWeight: "bold",
        }
      }}
      >
        <Stack.Screen name="Register" component={Register} />
        <Stack.Screen name="Login" component={Login} />
        <Stack.Screen name="PostDetail" component={PostDetail} />
        <Stack.Screen
          name="HomeTab"
          component={TabNavigator}
          options={{
            headerShown: false
          }}
        />
        <Stack.Screen name="CreatePost" component={CreatePost} />
        <Stack.Screen name="Profile" component={Profile} />
      </Stack.Navigator>
    </>
  )
}