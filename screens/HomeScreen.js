import React, { useContext } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import RecipeCard from '../components/RecipeCard';
import { useRecipes } from '../context/RecipeContext';

export default function HomeScreen({ navigation }) {
  const { recipes } = useRecipes();
  
  // Calculer les recettes à afficher - DÉCLARATION CORRECTE
  const featuredRecipes = Array.isArray(recipes) ? recipes.slice(0, 3) : [];
  const quickRecipes = Array.isArray(recipes) ? recipes.filter(r => r.totalTime <= 30).slice(0, 3) : [];
  const recentRecipes = Array.isArray(recipes) ? recipes.slice().reverse().slice(0, 3) : [];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Hero Section */}
      <View style={styles.heroSection}>
        <Image 
          source={{ uri: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800' }}
          style={styles.heroImage}
        />
        <View style={styles.heroOverlay}>
          <Text style={styles.heroTitle}>Bienvenue sur ChefEnPoche</Text>
          <Text style={styles.heroSubtitle}>
            Découvrez des recettes délicieuses et partagez vos créations
          </Text>
          <TouchableOpacity 
            style={styles.heroButton}
            onPress={() => navigation.navigate('Recettes')}
          >
            <Text style={styles.heroButtonText}>Explorer les recettes</Text>
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Featured Recipes */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recettes populaires</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Recettes')}>
            <Text style={styles.seeAll}>Voir tout</Text>
          </TouchableOpacity>
        </View>
        
        {featuredRecipes.length > 0 ? (
          featuredRecipes.map(recipe => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))
        ) : (
          <View style={styles.emptySection}>
            <Ionicons name="restaurant-outline" size={40} color="#ddd" />
            <Text style={styles.emptyText}>Aucune recette disponible</Text>
            <TouchableOpacity 
              style={styles.createFirstButton}
              onPress={() => navigation.navigate('CreateRecipe')}
            >
              <Text style={styles.createFirstButtonText}>Créer ma première recette</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Quick Recipes - Afficher seulement si il y a des recettes rapides */}
      {quickRecipes.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recettes rapides</Text>
            <Ionicons name="flash" size={20} color="#FF6B35" />
          </View>
          
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.horizontalScroll}
          >
            {quickRecipes.map(recipe => (
              <TouchableOpacity 
                key={recipe.id} 
                style={styles.quickRecipeCard}
                onPress={() => navigation.navigate('RecipeDetail', { recipeId: recipe.id })}
              >
                <Image 
                  source={{ uri: recipe.imageUrl }} 
                  style={styles.quickRecipeImage}
                  defaultSource={{ uri: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400' }}
                />
                <View style={styles.quickRecipeContent}>
                  <Text style={styles.quickRecipeTitle} numberOfLines={1}>
                    {recipe.title}
                  </Text>
                  <View style={styles.quickRecipeInfo}>
                    <View style={styles.quickRecipeInfoItem}>
                      <Ionicons name="time-outline" size={14} color="#666" />
                      <Text style={styles.quickRecipeInfoText}>{recipe.totalTime} min</Text>
                    </View>
                    <View style={[
                      styles.difficultyBadge,
                      { backgroundColor: recipe.difficulty === 'facile' ? '#2Ecc71' : '#f39c12' }
                    ]}>
                      <Text style={styles.difficultyBadgeText}>{recipe.difficulty}</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Recent Recipes - Afficher seulement si il y a des recettes récentes */}
      {recentRecipes.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Nouvelles recettes</Text>
            <Ionicons name="newspaper" size={20} color="#FF6B35" />
          </View>
          
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.horizontalScroll}
          >
            {recentRecipes.map(recipe => (
              <TouchableOpacity 
                key={recipe.id} 
                style={styles.recentRecipeCard}
                onPress={() => navigation.navigate('RecipeDetail', { recipeId: recipe.id })}
              >
                <Image 
                  source={{ uri: recipe.imageUrl }} 
                  style={styles.recentRecipeImage}
                  defaultSource={{ uri: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400' }}
                />
                <View style={styles.recentRecipeContent}>
                  <Text style={styles.recentRecipeTitle} numberOfLines={2}>
                    {recipe.title}
                  </Text>
                  <Text style={styles.recentRecipeAuthor}>Par {recipe.author}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Categories - Toujours afficher */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Catégories</Text>
        <View style={styles.categoriesContainer}>
          {[
            { 
              name: 'Entrées', 
              icon: 'leaf', 
              count: Array.isArray(recipes) ? recipes.filter(r => r.category === 'entree').length : 0 
            },
            { 
              name: 'Plats', 
              icon: 'restaurant', 
              count: Array.isArray(recipes) ? recipes.filter(r => r.category === 'plat').length : 0 
            },
            { 
              name: 'Desserts', 
              icon: 'ice-cream', 
              count: Array.isArray(recipes) ? recipes.filter(r => r.category === 'dessert').length : 0 
            },
            { 
              name: 'Boissons', 
              icon: 'wine', 
              count: Array.isArray(recipes) ? recipes.filter(r => r.category === 'boisson').length : 0 
            },
          ].map((category, index) => (
            <TouchableOpacity 
              key={index} 
              style={styles.categoryCard}
              onPress={() => navigation.navigate('Recettes')}
            >
              <View style={styles.categoryIconContainer}>
                <Ionicons name={category.icon} size={24} color="#FF6B35" />
              </View>
              <Text style={styles.categoryName}>{category.name}</Text>
              <Text style={styles.categoryCount}>
                {category.count} recette{category.count !== 1 ? 's' : ''}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Call to Action - Toujours afficher */}
      <View style={styles.ctaSection}>
        <View style={styles.ctaContent}>
          <Ionicons name="restaurant" size={40} color="#FF6B35" />
          <Text style={styles.ctaTitle}>Partagez vos recettes</Text>
          <Text style={styles.ctaText}>
            Rejoignez notre communauté et partagez vos créations culinaires
          </Text>
          <TouchableOpacity 
            style={styles.ctaButton}
            onPress={() => navigation.navigate('CreateRecipe')}
          >
            <Text style={styles.ctaButtonText}>Créer une recette</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  heroSection: {
    position: 'relative',
    height: 300,
    marginBottom: 24,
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
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 20,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.9,
    marginBottom: 20,
  },
  heroButton: {
    backgroundColor: '#FF6B35',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  heroButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2D3436',
  },
  seeAll: {
    color: '#FF6B35',
    fontSize: 14,
    fontWeight: '600',
  },
  emptySection: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  emptyText: {
    fontSize: 16,
    color: '#95a5a6',
    marginTop: 12,
    marginBottom: 20,
  },
  createFirstButton: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  createFirstButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  horizontalScroll: {
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  quickRecipeCard: {
    width: 200,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    overflow: 'hidden',
  },
  quickRecipeImage: {
    width: '100%',
    height: 120,
  },
  quickRecipeContent: {
    padding: 12,
  },
  quickRecipeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 8,
  },
  quickRecipeInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quickRecipeInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickRecipeInfoText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  difficultyBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  recentRecipeCard: {
    width: 160,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    overflow: 'hidden',
  },
  recentRecipeImage: {
    width: '100%',
    height: 100,
  },
  recentRecipeContent: {
    padding: 12,
  },
  recentRecipeTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 4,
    height: 40,
  },
  recentRecipeAuthor: {
    fontSize: 12,
    color: '#95a5a6',
    fontStyle: 'italic',
  },
  categoriesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  categoryCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryIconContainer: {
    width: 50,
    height: 50,
    backgroundColor: '#FFF0EB',
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 4,
  },
  categoryCount: {
    fontSize: 12,
    color: '#95a5a6',
  },
  ctaSection: {
    backgroundColor: '#FF6B35',
    margin: 16,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  ctaContent: {
    alignItems: 'center',
  },
  ctaTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 12,
    marginBottom: 8,
  },
  ctaText: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.9,
    textAlign: 'center',
    marginBottom: 20,
  },
  ctaButton: {
    backgroundColor: '#fff',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
  },
  ctaButtonText: {
    color: '#FF6B35',
    fontSize: 16,
    fontWeight: '600',
  },
});