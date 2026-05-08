
import Home from "../screens/Home";
import Search from "../screens/Search";
import Profile from "../screens/Profile"
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@react-native-vector-icons/ionicons"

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
              case "Profile":
                iconName = focused ? "person-circle" : "person-circle-outline";
                break;
            }
            return (
              <Ionicons name={iconName} color={color} size={size} />
            );
          },
        })}>
        <Tab.Screen name="Home" component={Home} />
        <Tab.Screen name="Search" component={Search} />
        <Tab.Screen name="Profile" component={Profile} />
      </Tab.Navigator>
    </>
  )
}