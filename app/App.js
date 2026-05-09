import RootStack from './navigators/RootStack';
import { NavigationContainer } from '@react-navigation/native';
import AuthProvider from './contexts/AuthContext'
import { ApolloProvider } from '@apollo/client/react';
import { client } from './config/apollo'

export default function App() {
  return (
    <AuthProvider>
      <ApolloProvider client={client}>
        <NavigationContainer>
          <RootStack />
        </NavigationContainer>
      </ApolloProvider>
    </AuthProvider>
  );
}
