
import Home from "../screens/Home";
import Search from "../screens/Search";
import Profile from "../screens/Profile"
import CreatePost from "../screens/CreatePost";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@react-native-vector-icons/ionicons"
import { StyleSheet, Text, View } from "react-native";
import { COLORS, FONT_SIZES, FONT_WEIGHTS, SPACING } from "../config/theme";

/* 
  Screens yang ada di bottom tab:
    1. Home (Show Posts)
    2. Search (Show search)
    3. Create Post -> Pake sidebar aja -> Paling ada tombol yang ngarahin ke sidebar, tapi tetep ada di navigator
    4. Following (Show post yang following aja) -> OPTIONAL
    5. Profile (Show profile diri)
*/

const Tab = createBottomTabNavigator()

export default function TabNavigator() {
  return (
    <>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused,  color, size }) => {
            let iconName;
            switch (route.name) {
              case "Home":
                iconName = focused ? "home" : "home-outline";
                break;
              case "Search":
                iconName = focused ? "search" : "search-outline";
                break;
              case "CreatePost":
                iconName = focused ? "add-circle" : "add-circle-outline";
                break;
              case "Profile":
                iconName = focused ? "person-circle" : "person-circle-outline";
                break;
            }
            return (
              <Ionicons name={iconName} color={color} size={size} />
            );
          },
          tabBarStyle: {
            backgroundColor: COLORS.black,
            borderTopColor: COLORS.border,
          },
          tabBarActiveTintColor: COLORS.primary,
          tabBarInactiveTintColor: COLORS.textLight,
          headerShown: true,
          headerStyle: {
            backgroundColor: COLORS.black,
          },
          headerShadowVisible: false,
          headerTitle: "",
          headerLeft: () => (
            <View style={styles.headerLeft}>
              <Ionicons name="logo-youtube" size={26} color={COLORS.primary} />
              <Text style={styles.headerText}>
                Hacktiv<Text style={styles.headerAccent}>Tube</Text>
              </Text>
            </View>
          ),
        })}>
        <Tab.Screen name="Home" component={Home} />
        <Tab.Screen name="Search" component={Search} />
        <Tab.Screen
          name="CreatePost"
          component={CreatePost}
          options={{
            title: "Create",
          }}
        />
        <Tab.Screen name="Profile" component={Profile} />
      </Tab.Navigator>
    </>
  )
}

const styles = StyleSheet.create({
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    paddingLeft: SPACING.md,
  },
  headerText: {
    color: COLORS.text,
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.bold,
  },
  headerAccent: {
    color: COLORS.primary,
  },
});