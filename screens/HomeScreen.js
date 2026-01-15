import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Alert, 
  Image, // ✅ Doit être ici
  Dimensions 
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useRecipes } from '../context/RecipeContext';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { recipes, filteredRecipes } = useRecipes();

  // Navigation vers les écrans du Stack
  const navigateToCreateRecipe = () => {
    navigation.navigate('CreateRecipe');
  };

  const navigateToRecipes = () => {
    navigation.navigate('Recipes');
  };

  const navigateToRecipeDetail = (recipeId) => {
    navigation.navigate('RecipeDetail', { recipeId });
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    } catch (error) {
      Alert.alert('Erreur', 'Erreur lors de la déconnexion');
    }
  };
const displayRecipes = filteredRecipes || recipes || [];
  // Image de bienvenue
  const welcomeImage = 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';

  // Calculer le nombre de recettes par catégorie
const recipesByCategory = {
    entree: displayRecipes.filter(r => r.category === 'entree').length,
    plat: displayRecipes.filter(r => r.category === 'plat').length,
    dessert: displayRecipes.filter(r => r.category === 'dessert').length,
    boisson: displayRecipes.filter(r => r.category === 'boisson').length,
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Section d'en-tête avec image de bienvenue */}
      <View style={styles.heroSection}>
        <Image 
          source={{ uri: welcomeImage }} 
          style={styles.heroImage}
          resizeMode="cover"
        />
        <View style={styles.heroOverlay}>
          <Text style={styles.heroTitle}>ChefEnPoche</Text>
          <Text style={styles.heroSubtitle}>
            Découvrez, créez et partagez vos meilleures recettes
          </Text>
          <Text style={styles.welcomeText}>
            {user?.username ? `Bienvenue, ${user.username} !` : 'Bienvenue !'}
          </Text>
        </View>
      </View>

      {/* Stats rapides */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="book" size={30} color="#FF6B35" />
          <Text style={styles.statNumber}>{recipes?.length || 0}</Text>
          <Text style={styles.statLabel}>Total recettes</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="fast-food" size={30} color="#FF6B35" />
          <Text style={styles.statNumber}>{recipesByCategory.plat}</Text>
          <Text style={styles.statLabel}>Plats</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="ice-cream" size={30} color="#FF6B35" />
          <Text style={styles.statNumber}>{recipesByCategory.dessert}</Text>
          <Text style={styles.statLabel}>Desserts</Text>
        </View>
      </View>

      {/* Actions rapides */}
      <View style={styles.quickActionsRow}>
        <TouchableOpacity 
          style={styles.quickAction}
          onPress={navigateToCreateRecipe}
        >
          <View style={styles.quickActionIcon}>
            <Ionicons name="add-circle" size={32} color="#fff" />
          </View>
          <Text style={styles.quickActionText}>Créer</Text>
          <Text style={styles.quickActionSubtext}>une recette</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.quickAction}
          onPress={navigateToRecipes}
        >
          <View style={styles.quickActionIcon}>
            <Ionicons name="restaurant" size={32} color="#fff" />
          </View>
          <Text style={styles.quickActionText}>Explorer</Text>
          <Text style={styles.quickActionSubtext}>toutes les recettes</Text>
        </TouchableOpacity>
      </View>

      {/* Section : Toutes les recettes */}
      <View style={styles.allRecipesSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Vos recettes</Text>
          <TouchableOpacity onPress={navigateToRecipes}>
            <Text style={styles.seeAllText}>Voir tout</Text>
          </TouchableOpacity>
        </View>
        
        {recipes && recipes.length > 0 ? (
          <View style={styles.recipesGrid}>
              {displayRecipes.map((recipe, index) => (
              <TouchableOpacity 
                key={recipe._id || recipe.id || index}
                style={styles.recipeCard}
                onPress={() => navigateToRecipeDetail(recipe._id || recipe.id)}
              >
                <Image 
                  source={{ uri: recipe.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400' }} 
                  style={styles.recipeImage}
                  resizeMode="cover"
                />
                <View style={styles.recipeInfo}>
                  <Text style={styles.recipeTitle} numberOfLines={1}>
                    {recipe.title || 'Recette sans titre'}
                  </Text>
                  <View style={styles.recipeMeta}>
                    <View style={styles.metaItem}>
                      <Ionicons name="time-outline" size={12} color="#666" />
                      <Text style={styles.metaText}>
                        {recipe.totalTime || (recipe.prepTime || 0) + (recipe.cookTime || 0)} min
                      </Text>
                    </View>
                    <View style={styles.categoryBadge}>
                      <Text style={styles.categoryText}>
                        {recipe.category === 'entree' ? 'Entrée' : 
                         recipe.category === 'plat' ? 'Plat' : 
                         recipe.category === 'dessert' ? 'Dessert' : 'Boisson'}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.recipeFooter}>
                    <View style={[
                      styles.difficultyBadge, 
                      styles[`difficulty${recipe.difficulty?.charAt(0).toUpperCase() + recipe.difficulty?.slice(1) || 'Facile'}`]
                    ]}>
                      <Text style={styles.difficultyText}>{recipe.difficulty || 'facile'}</Text>
                    </View>
                    <View style={styles.ratingContainer}>
                      <Ionicons name="star" size={12} color="#FFD700" />
                      <Text style={styles.ratingText}>{recipe.rating?.toFixed(1) || '4.0'}</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="restaurant-outline" size={60} color="#ccc" />
            <Text style={styles.emptyStateText}>Aucune recette encore</Text>
            <Text style={styles.emptyStateSubtext}>
              Créez votre première recette pour commencer votre collection !
            </Text>
            <TouchableOpacity 
              style={styles.createFirstButton}
              onPress={navigateToCreateRecipe}
            >
              <Ionicons name="add" size={20} color="#fff" />
              <Text style={styles.createFirstButtonText}>Créer ma première recette</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Statistiques détaillées par catégorie */}
      <View style={styles.categoriesSection}>
        <Text style={styles.sectionTitle}>Recettes par catégorie</Text>
        <View style={styles.categoriesGrid}>
          <View style={styles.categoryItem}>
            <View style={[styles.categoryIcon, { backgroundColor: '#FF6B35' }]}>
              <Ionicons name="leaf" size={24} color="#fff" />
            </View>
            <Text style={styles.categoryCount}>{recipesByCategory.entree}</Text>
            <Text style={styles.categoryLabel}>Entrées</Text>
          </View>
          <View style={styles.categoryItem}>
            <View style={[styles.categoryIcon, { backgroundColor: '#2Ecc71' }]}>
              <Ionicons name="fast-food" size={24} color="#fff" />
            </View>
            <Text style={styles.categoryCount}>{recipesByCategory.plat}</Text>
            <Text style={styles.categoryLabel}>Plats</Text>
          </View>
          <View style={styles.categoryItem}>
            <View style={[styles.categoryIcon, { backgroundColor: '#9B59B6' }]}>
              <Ionicons name="ice-cream" size={24} color="#fff" />
            </View>
            <Text style={styles.categoryCount}>{recipesByCategory.dessert}</Text>
            <Text style={styles.categoryLabel}>Desserts</Text>
          </View>
          <View style={styles.categoryItem}>
            <View style={[styles.categoryIcon, { backgroundColor: '#3498DB' }]}>
              <Ionicons name="wine" size={24} color="#fff" />
            </View>
            <Text style={styles.categoryCount}>{recipesByCategory.boisson}</Text>
            <Text style={styles.categoryLabel}>Boissons</Text>
          </View>
        </View>
      </View>

      {/* Bouton de déconnexion */}
      <TouchableOpacity 
        style={styles.logoutButton}
        onPress={handleLogout}
      >
        <Ionicons name="log-out" size={20} color="#FF6B35" />
        <Text style={styles.logoutText}>Déconnexion</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  heroSection: {
    height: 250,
    position: 'relative',
    marginBottom: 20,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 20,
    paddingTop: 40,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#fff',
    marginBottom: 10,
    opacity: 0.9,
  },
  welcomeText: {
    fontSize: 18,
    color: '#FF6B35',
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    marginHorizontal: 5,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2D3436',
    marginTop: 5,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  quickActionsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  quickAction: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    marginHorizontal: 5,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  quickActionIcon: {
    width: 60,
    height: 60,
    backgroundColor: '#FF6B35',
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  quickActionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 2,
  },
  quickActionSubtext: {
    fontSize: 12,
    color: '#666',
  },
  allRecipesSection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2D3436',
  },
  seeAllText: {
    fontSize: 14,
    color: '#FF6B35',
    fontWeight: '600',
  },
  recipesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  recipeCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  recipeImage: {
    width: '100%',
    height: 120,
  },
  recipeInfo: {
    padding: 12,
  },
  recipeTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 8,
  },
  recipeMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 10,
    color: '#666',
    marginLeft: 4,
  },
  categoryBadge: {
    backgroundColor: '#FFF0EB',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  categoryText: {
    fontSize: 10,
    color: '#FF6B35',
    fontWeight: '600',
  },
  recipeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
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
    fontSize: 10,
    color: '#fff',
    fontWeight: '600',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 10,
    color: '#666',
    marginLeft: 2,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    backgroundColor: '#fff',
    borderRadius: 15,
    paddingHorizontal: 20,
  },
  emptyStateText: {
    fontSize: 18,
    color: '#666',
    marginTop: 20,
    fontWeight: '600',
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 10,
    textAlign: 'center',
    lineHeight: 20,
  },
  createFirstButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6B35',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 20,
  },
  createFirstButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  categoriesSection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  categoriesGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  categoryItem: {
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 15,
    width: '23%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  categoryIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  categoryCount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 2,
  },
  categoryLabel: {
    fontSize: 11,
    color: '#666',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#FF6B35',
    padding: 15,
    borderRadius: 10,
    marginHorizontal: 20,
    marginBottom: 30,
  },
  logoutText: {
    color: '#FF6B35',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});