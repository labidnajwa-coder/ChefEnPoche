// App.js
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context'; // AJOUTER
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider } from './context/AuthContext';
import { RecipeProvider } from './context/RecipeContext';
import AppNavigator from './navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider> 
      <AuthProvider>
        <RecipeProvider>
          <NavigationContainer>
            <AppNavigator />
          </NavigationContainer>
        </RecipeProvider>
      </AuthProvider>
    </SafeAreaProvider> 
  );
}