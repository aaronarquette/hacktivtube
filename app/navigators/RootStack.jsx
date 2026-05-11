import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Register from "../screens/Register";
import Login from "../screens/Login";
import PostDetail from "../screens/PostDetail";
import CreatePost from "../screens/CreatePost";
import Profile from "../screens/Profile"
import TabNavigator from "./TabNavigator";
import { useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";
import { COLORS, FONT_WEIGHTS } from "../config/theme";

const Stack = createNativeStackNavigator()

export default function RootStack() {
  const { isSignedIn } = useContext(AuthContext)
  // Ini buat view yang ngestack, jadi gak termasuk buat view yg ada bottom tabnya. Buat views yang ada di tab, pake TabNavigator

  return (
    <Stack.Navigator screenOptions={{
      headerStyle: {
        backgroundColor: COLORS.black,
      },
      headerTintColor: COLORS.text,
      headerTitleStyle: {
        fontWeight: FONT_WEIGHTS.bold,
      }
    }}
    >
      {isSignedIn ?
        (<>
          <Stack.Screen name="HomeTab" component={TabNavigator}
            options={{
              headerShown: false
            }}
          />
          <Stack.Screen name="CreatePost" component={CreatePost} />
          <Stack.Screen name="Profile" component={Profile} />
          <Stack.Screen name="PostDetail" component={PostDetail} />
        </>)
        : (<>
          <Stack.Screen name="Login" component={Login} />
          <Stack.Screen name="Register" component={Register} />
        </>)
      }
    </Stack.Navigator>
  )
}