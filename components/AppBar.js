import React, { useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';

export default function AppBar({ route, options, back }) {
  const navigation = useNavigation();
  const { user, logout } = useAuth();
  
  const getTitle = () => {
    if (options?.title) return options.title;
    if (route?.name) {
      const titles = {
        'Accueil': 'ChefEnPoche',
        'Recettes': 'Recettes',
        'Créer': 'Nouvelle recette',
        'Profil': 'Mon Profil',
        'Login': 'Connexion',
        'SignUp': 'Inscription',
      };
      return titles[route.name] || route.name;
    }
    return 'ChefEnPoche';
  };

  const handleLogout = () => {
    logout();
    navigation.navigate('Login');
  };

  return (
    <SafeAreaView style={{ backgroundColor: '#FF6B35' }}>
      <View style={styles.appBar}>
        {back ? (
          <TouchableOpacity 
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
        ) : (
          <View style={styles.logoContainer}>
            <Ionicons name="restaurant" size={24} color="#fff" />
            <Text style={styles.logoText}>ChefEnPoche</Text>
          </View>
        )}
        
        <Text style={styles.title}>{getTitle()}</Text>
        
        {user && route?.name === 'Recettes' && (
          <TouchableOpacity 
            onPress={() => navigation.navigate('CreateRecipe')}
            style={styles.addButton}
          >
            <Ionicons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        )}
        
        {user && route?.name === 'Profil' && (
          <TouchableOpacity 
            onPress={handleLogout}
            style={styles.logoutButton}
          >
            <Ionicons name="log-out-outline" size={24} color="#fff" />
          </TouchableOpacity>
        )}
        
        {!user && route?.name === 'Login' && (
          <TouchableOpacity 
            onPress={() => navigation.navigate('SignUp')}
            style={styles.signupButton}
          >
            <Text style={styles.signupButtonText}>S'inscrire</Text>
          </TouchableOpacity>
        )}
        
        {!back && !route?.name && (
          <View style={{ width: 40 }} />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  appBar: {
    height: 60,
    backgroundColor: '#FF6B35',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  backButton: {
    padding: 8,
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 16,
  },
  addButton: {
    padding: 8,
  },
  logoutButton: {
    padding: 8,
  },
  signupButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  signupButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});