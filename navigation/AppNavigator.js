// navigation/AppNavigator.js
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Import des écrans
import LoginScreen from '../screens/LoginScreen';
import SignUpScreen from '../screens/SignUpScreen';
import MainTabNavigator from './MainTabNavigator';
import CreateRecipeScreen from '../screens/CreateRecipeScreen';
import RecipeDetailScreen from '../screens/RecipeDetailScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{
        headerShown: false,
      }}
    >
      {/* Écrans d'authentification */}
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="SignUp" component={SignUpScreen} />
      
      {/* Écran principal avec onglets */}
      <Stack.Screen name="Main" component={MainTabNavigator} />
      
      {/* Écrans modaux - AJOUTER Recipes comme écran séparé si nécessaire */}
      <Stack.Screen 
        name="CreateRecipe" 
        component={CreateRecipeScreen}
        options={{
          headerShown: true,
          title: 'Nouvelle recette',
          headerStyle: {
            backgroundColor: '#fff',
          },
          headerTintColor: '#2D3436',
        }}
      />
      <Stack.Screen 
        name="RecipeDetail" 
        component={RecipeDetailScreen}
        options={{
          headerShown: true,
          title: 'Détails',
          headerStyle: {
            backgroundColor: '#fff',
          },
          headerTintColor: '#2D3436',
        }}
      />
    </Stack.Navigator>
  );
}