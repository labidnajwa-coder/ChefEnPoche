import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RecipeProvider } from './context/RecipeContext';
import AppNavigator from './navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <RecipeProvider>
        <AppNavigator />
      </RecipeProvider>
    </SafeAreaProvider>
  );
}