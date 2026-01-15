import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const RecipeContext = createContext();

export const useRecipes = () => useContext(RecipeContext);

export const RecipeProvider = ({ children }) => {
  const [recipes, setRecipes] = useState([]);
  const [filteredRecipes, setFilteredRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Charger les recettes au démarrage
  useEffect(() => {
    loadRecipes();
  }, []);

  // Mettre à jour filteredRecipes quand recipes change
  useEffect(() => {
    setFilteredRecipes(recipes);
  }, [recipes]);

  const loadRecipes = async () => {
    try {
      // Essayer de charger depuis AsyncStorage
      const storedRecipes = await AsyncStorage.getItem('recipes');
      
      if (storedRecipes) {
        const parsedRecipes = JSON.parse(storedRecipes);
        setRecipes(parsedRecipes);
        setFilteredRecipes(parsedRecipes);
      } else {
        // Charger des recettes mock par défaut
        const mockRecipes = [
          {
            _id: '1',
            id: '1',
            title: 'Pâtes Carbonara',
            description: 'Une délicieuse recette de pâtes italiennes',
            category: 'plat',
            difficulty: 'facile',
            prepTime: 10,
            cookTime: 15,
            totalTime: 25,
            servings: 4,
            imageUrl: 'https://images.unsplash.com/photo-1598866594230-a7c12756260f?w=400',
            ingredients: [
              { id: '1', name: 'pâtes', quantity: 400, unit: 'g' },
              { id: '2', name: 'lardons', quantity: 200, unit: 'g' },
              { id: '3', name: 'œufs', quantity: 3, unit: 'unités' },
            ],
            steps: [
              { order: 1, description: 'Faire cuire les pâtes' },
              { order: 2, description: 'Faire revenir les lardons' },
            ],
            author: 'Chef EnPoche',
            authorId: '1',
            createdAt: '2024-01-01',
            rating: 4.5,
          },
          {
            _id: '2',
            id: '2',
            title: 'Salade César',
            description: 'Salade fraîche et légère',
            category: 'entree',
            difficulty: 'facile',
            prepTime: 15,
            cookTime: 0,
            totalTime: 15,
            servings: 2,
            imageUrl: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400',
            ingredients: [
              { id: '1', name: 'laitue', quantity: 1, unit: 'tête' },
              { id: '2', name: 'poulet', quantity: 200, unit: 'g' },
            ],
            steps: [
              { order: 1, description: 'Laver la salade' },
              { order: 2, description: 'Couper le poulet' },
            ],
            author: 'Chef EnPoche',
            authorId: '1',
            createdAt: '2024-01-02',
            rating: 4.0,
          },
        ];
        
        setRecipes(mockRecipes);
        setFilteredRecipes(mockRecipes);
        await AsyncStorage.setItem('recipes', JSON.stringify(mockRecipes));
      }
      setLoading(false);
    } catch (error) {
      console.error('Erreur chargement recettes:', error);
      setError('Erreur de chargement des recettes');
      setLoading(false);
    }
  };

  // Fonction filterRecipes stable
  const filterRecipes = useCallback((filters = {}) => {
    let filtered = [...recipes];
    
    if (filters.category && filters.category !== 'tous') {
      filtered = filtered.filter(recipe => recipe.category === filters.category);
    }
    
    if (filters.difficulty && filters.difficulty !== 'tous') {
      filtered = filtered.filter(recipe => recipe.difficulty === filters.difficulty);
    }
    
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(recipe => 
        recipe.title.toLowerCase().includes(searchLower) ||
        (recipe.description && recipe.description.toLowerCase().includes(searchLower))
      );
    }
    
    setFilteredRecipes(filtered);
  }, [recipes]);

  const getRecipe = useCallback((id) => {
    return recipes.find(recipe => recipe._id === id || recipe.id === id);
  }, [recipes]);

  const createRecipe = async (recipeData) => {
    try {
      const newRecipe = {
        ...recipeData,
        _id: Date.now().toString(),
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
      };
      
      const updatedRecipes = [...recipes, newRecipe];
      setRecipes(updatedRecipes);
      setFilteredRecipes(updatedRecipes);
      
      // Sauvegarder dans AsyncStorage
      await AsyncStorage.setItem('recipes', JSON.stringify(updatedRecipes));
      
      return newRecipe;
    } catch (error) {
      console.error('Erreur création recette:', error);
      throw error;
    }
  };

  const updateRecipe = async (id, updatedData) => {
    try {
      const updatedRecipes = recipes.map(recipe => 
        (recipe._id === id || recipe.id === id) ? { ...recipe, ...updatedData } : recipe
      );
      
      setRecipes(updatedRecipes);
      setFilteredRecipes(updatedRecipes);
      
      // Sauvegarder dans AsyncStorage
      await AsyncStorage.setItem('recipes', JSON.stringify(updatedRecipes));
      
      return updatedRecipes.find(recipe => recipe._id === id || recipe.id === id);
    } catch (error) {
      console.error('Erreur mise à jour recette:', error);
      throw error;
    }
  };

  return (
    <RecipeContext.Provider
      value={{
        recipes, // Retourne toujours toutes les recettes
        filteredRecipes, // Recettes filtrées
        loading,
        error,
        filterRecipes,
        getRecipe,
        createRecipe,
        updateRecipe,
      }}
    >
      {children}
    </RecipeContext.Provider>
  );
};