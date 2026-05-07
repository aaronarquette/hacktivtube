import { StatusBar } from 'expo-status-bar';
import RootStack from './navigators/RootStack';
import { NavigationContainer } from '@react-navigation/native';

export default function App() {
  return (
      <NavigationContainer >
        <RootStack />
      </NavigationContainer>
  );
}
