import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

export default function RecipeCard({ recipe }) {
  const navigation = useNavigation();
  
  const getDifficultyColor = (difficulty) => {
    switch(difficulty) {
      case 'facile': return '#2Ecc71';
      case 'moyen': return '#f39c12';
      case 'difficile': return '#e74c3c';
      default: return '#95a5a6';
    }
  };

  const getCategoryIcon = (category) => {
    switch(category) {
      case 'entree': return 'leaf';
      case 'plat': return 'restaurant';
      case 'dessert': return 'ice-cream';
      default: return 'fast-food';
    }
  };

  return (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => navigation.navigate('RecipeDetail', { recipeId: recipe.id })}
    >
      <Image 
        source={{ uri: recipe.imageUrl }} 
        style={styles.image}
        defaultSource={{ uri: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400' }}
      />
      
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={1}>{recipe.title}</Text>
          <View style={[
            styles.difficultyBadge,
            { backgroundColor: getDifficultyColor(recipe.difficulty) }
          ]}>
            <Text style={styles.difficultyText}>{recipe.difficulty}</Text>
          </View>
        </View>
        
        <Text style={styles.description} numberOfLines={2}>
          {recipe.description}
        </Text>
        
        <View style={styles.footer}>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Ionicons name="time-outline" size={16} color="#666" />
              <Text style={styles.infoText}>{recipe.totalTime} min</Text>
            </View>
            
            <View style={styles.infoItem}>
              <Ionicons name="people-outline" size={16} color="#666" />
              <Text style={styles.infoText}>{recipe.servings} pers.</Text>
            </View>
            
            <View style={styles.infoItem}>
              <Ionicons name={getCategoryIcon(recipe.category)} size={16} color="#666" />
              <Text style={styles.infoText}>{recipe.category}</Text>
            </View>
          </View>
          
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={16} color="#FFD166" />
            <Text style={styles.ratingText}>{recipe.rating}</Text>
          </View>
        </View>
        
        <Text style={styles.author}>Par {recipe.author}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginVertical: 8,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 180,
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D3436',
    flex: 1,
    marginRight: 8,
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  difficultyText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  description: {
    fontSize: 14,
    color: '#636E72',
    marginBottom: 12,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    flex: 1,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF9E6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#E5B800',
    marginLeft: 4,
  },
  author: {
    fontSize: 12,
    color: '#95a5a6',
    fontStyle: 'italic',
  },
});