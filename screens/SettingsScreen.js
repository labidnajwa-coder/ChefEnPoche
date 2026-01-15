import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function SettingsScreen({ navigation }) {
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const menuItems = [
    {
      title: 'Notifications',
      icon: 'notifications-outline',
      type: 'switch',
      value: notifications,
      onValueChange: setNotifications,
    },
    {
      title: 'Mode sombre',
      icon: 'moon-outline',
      type: 'switch',
      value: darkMode,
      onValueChange: setDarkMode,
    },
    {
      title: 'Langue',
      icon: 'language-outline',
      type: 'nav',
      onPress: () => navigation.navigate('Language'),
    },
    {
      title: 'Aide et support',
      icon: 'help-circle-outline',
      type: 'nav',
      onPress: () => navigation.navigate('Help'),
    },
    {
      title: 'À propos',
      icon: 'information-circle-outline',
      type: 'nav',
      onPress: () => navigation.navigate('About'),
    },
  ];

  return (
    <ScrollView style={styles.container}>
      {menuItems.map((item, index) => (
        <TouchableOpacity
          key={index}
          style={styles.menuItem}
          onPress={item.onPress}
          disabled={item.type === 'switch'}
        >
          <View style={styles.menuItemLeft}>
            <Ionicons name={item.icon} size={24} color="#666" />
            <Text style={styles.menuItemText}>{item.title}</Text>
          </View>
          {item.type === 'switch' ? (
            <Switch
              value={item.value}
              onValueChange={item.onValueChange}
              trackColor={{ false: '#ddd', true: '#FF6B35' }}
            />
          ) : (
            <Ionicons name="chevron-forward" size={20} color="#ccc" />
          )}
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}
// AJOUTER LES STYLES MANQUANTS
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuItemText: {
    fontSize: 16,
    color: '#2D3436',
    marginLeft: 15,
  },
});