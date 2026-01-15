import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image, // ✅ Doit être ici
  TouchableOpacity,
  TextInput,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRecipes } from '../context/RecipeContext';

export default function RecipesScreen({ navigation }) {
  const { recipes, loading, error, filterRecipes } = useRecipes();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('tous');
  const [selectedDifficulty, setSelectedDifficulty] = useState('tous');

  const categories = [
    { id: 'tous', label: 'Tous' },
    { id: 'entree', label: 'Entrées' },
    { id: 'plat', label: 'Plats' },
    { id: 'dessert', label: 'Desserts' },
    { id: 'boisson', label: 'Boissons' },
  ];

  const difficulties = [
    { id: 'tous', label: 'Tous' },
    { id: 'facile', label: 'Facile' },
    { id: 'moyen', label: 'Moyen' },
    { id: 'difficile', label: 'Difficile' },
  ];

  useEffect(() => {
    if (filterRecipes) {
      applyFilters();
    }
  }, [selectedCategory, selectedDifficulty, searchQuery]);

  const applyFilters = () => {
    const filters = {};
    if (selectedCategory !== 'tous') filters.category = selectedCategory;
    if (selectedDifficulty !== 'tous') filters.difficulty = selectedDifficulty;
    if (searchQuery) filters.search = searchQuery;
    
    if (filterRecipes) {
      filterRecipes(filters);
    }
  };

  // Dans la fonction renderRecipeItem de RecipesScreen.js
const renderRecipeItem = ({ item }) => (
  <TouchableOpacity 
    style={styles.recipeCard}
    onPress={() => navigation.navigate('RecipeDetail', { recipeId: item._id })}
  >
    <Image 
      source={{ uri: item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400' }} 
      style={styles.recipeImage}
      resizeMode="cover"
    />
    <View style={styles.recipeInfo}>
      {/* CORRIGER ICI : Ajouter numberOfLines */}
      <Text style={styles.recipeTitle} numberOfLines={1}>{item.title}</Text>
      <Text style={styles.recipeDescription} numberOfLines={2}>{item.description}</Text>
      
      <View style={styles.recipeMeta}>
        <View style={styles.metaItem}>
          <Ionicons name="time-outline" size={14} color="#666" />
          <Text style={styles.metaText}>{item.totalTime || (item.prepTime || 0) + (item.cookTime || 0)} min</Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="person-outline" size={14} color="#666" />
          <Text style={styles.metaText}>{item.servings || 2} pers.</Text>
        </View>
        <View style={[
          styles.difficultyBadge, 
          styles[`difficulty${item.difficulty?.charAt(0).toUpperCase() + item.difficulty?.slice(1) || 'Facile'}`]
        ]}>
          <Text style={styles.difficultyText}>{item.difficulty || 'facile'}</Text>
        </View>
      </View>
      
      <View style={styles.recipeFooter}>
        <Text style={styles.categoryBadge}>
          {item.category === 'entree' ? 'Entrée' : 
           item.category === 'plat' ? 'Plat' : 
           item.category === 'dessert' ? 'Dessert' : 'Boisson'}
        </Text>
        <View style={styles.ratingContainer}>
          <Ionicons name="star" size={14} color="#FFD700" />
          <Text style={styles.ratingText}>{item.rating?.toFixed(1) || '4.0'}</Text>
        </View>
      </View>
    </View>
  </TouchableOpacity>
);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Chargement des recettes...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text>Erreur: {error}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header avec recherche */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Recettes</Text>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher une recette..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#666" />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Filtres */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
      >
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat.id} // AJOUTER key
            style={[
              styles.filterButton,
              selectedCategory === cat.id && styles.filterButtonActive,
            ]}
            onPress={() => setSelectedCategory(cat.id)}
          >
            <Text
              style={[
                styles.filterButtonText,
                selectedCategory === cat.id && styles.filterButtonTextActive,
              ]}
            >
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.difficultyContainer}
      >
        {difficulties.map((diff) => (
          <TouchableOpacity
            key={diff.id} // AJOUTER key
            style={[
              styles.difficultyFilterButton,
              selectedDifficulty === diff.id && styles.difficultyFilterButtonActive,
              selectedDifficulty === diff.id && diff.id !== 'tous' && styles[`difficulty${diff.id.charAt(0).toUpperCase() + diff.id.slice(1)}`],
            ]}
            onPress={() => setSelectedDifficulty(diff.id)}
          >
            <Text
              style={[
                styles.difficultyFilterButtonText,
                selectedDifficulty === diff.id && styles.difficultyFilterButtonTextActive,
              ]}
            >
              {diff.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Liste des recettes */}
      <FlatList
        data={recipes || []} // AJOUTER vérification
        renderItem={renderRecipeItem}
        keyExtractor={(item) => item._id || item.id || Math.random().toString()} // CORRIGER keyExtractor
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="restaurant-outline" size={60} color="#ccc" />
            <Text style={styles.emptyText}>Aucune recette trouvée</Text>
            <Text style={styles.emptySubtext}>
              {searchQuery || selectedCategory !== 'tous' || selectedDifficulty !== 'tous'
                ? 'Essayez avec d\'autres filtres'
                : 'Créez votre première recette !'}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 15,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
    paddingHorizontal: 15,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
  },
  filterContainer: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
  },
  filterButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: '#F8F9FA',
    borderRadius: 20,
    marginRight: 10,
  },
  filterButtonActive: {
    backgroundColor: '#FF6B35',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#666',
  },
  filterButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  difficultyContainer: {
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: '#fff',
  },
  difficultyFilterButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: '#F8F9FA',
    borderRadius: 20,
    marginRight: 10,
  },
  difficultyFilterButtonActive: {
    backgroundColor: '#FF6B35',
  },
  difficultyFilterButtonText: {
    fontSize: 14,
    color: '#666',
  },
  difficultyFilterButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  listContainer: {
    padding: 20,
    paddingBottom: 100,
  },
  recipeCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  recipeImage: {
    width: '100%',
    height: 180,
  },
  recipeInfo: {
    padding: 15,
  },
  recipeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 5,
  },
  recipeDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
    lineHeight: 20,
  },
  recipeMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 15,
  },
  metaText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  difficultyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  difficultyFacile: {
    backgroundColor: '#2ECC71',
  },
  difficultyMoyen: {
    backgroundColor: '#F39C12',
  },
  difficultyDifficile: {
    backgroundColor: '#E74C3C',
  },
  difficultyText: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '600',
  },
  recipeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryBadge: {
    fontSize: 12,
    color: '#FF6B35',
    backgroundColor: '#FFF0EB',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    fontWeight: '600',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginTop: 20,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 10,
  },
   recipeTitle: {
    fontSize: 16, // Réduire de 18 à 16
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 5,
  },
  
  recipeDescription: {
    fontSize: 12, // Réduire de 14 à 12
    color: '#666',
    marginBottom: 15,
    lineHeight: 16, // Ajouter lineHeight
  },
  
  // Ajouter des styles pour les badges de difficulté
  difficultyFacile: {
    backgroundColor: '#2ECC71',
  },
  difficultyMoyen: {
    backgroundColor: '#F39C12',
  },
  difficultyDifficile: {
    backgroundColor: '#E74C3C',
  },
  
  // Améliorer le conteneur de métadonnées
  recipeMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    flexWrap: 'wrap', // Permettre le retour à la ligne si nécessaire
  },
  
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
    marginBottom: 5, // Ajouter marge basse
  },
  
  metaText: {
    fontSize: 11, // Réduire
    color: '#666',
    marginLeft: 4,
  },
  
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  
  difficultyText: {
    fontSize: 11, // Réduire
    color: '#fff',
    fontWeight: '600',
  },
});