import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRecipes } from '../context/RecipeContext';
import { useAuth } from '../context/AuthContext';

export default function EditRecipeScreen({ route, navigation }) {
  const { recipeId } = route.params;
  const { getRecipe, updateRecipe } = useRecipes();
  const { user } = useAuth();
  
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('plat');
  const [difficulty, setDifficulty] = useState('facile');
  const [prepTime, setPrepTime] = useState('15');
  const [cookTime, setCookTime] = useState('0');
  const [servings, setServings] = useState('2');
  const [imageUrl, setImageUrl] = useState('');
  const [ingredients, setIngredients] = useState([]);
  const [steps, setSteps] = useState([]);

  useEffect(() => {
    const fetchRecipe = () => {
      const recipeData = getRecipe(recipeId);
      if (recipeData) {
        setRecipe(recipeData);
        setTitle(recipeData.title);
        setDescription(recipeData.description);
        setCategory(recipeData.category);
        setDifficulty(recipeData.difficulty);
        setPrepTime(recipeData.prepTime.toString());
        setCookTime(recipeData.cookTime.toString());
        setServings(recipeData.servings.toString());
        setImageUrl(recipeData.imageUrl);
        setIngredients(recipeData.ingredients);
        setSteps(recipeData.steps);
      }
      setLoading(false);
    };

    fetchRecipe();
  }, [recipeId]);

  const handleUpdate = async () => {
    // Validation similaire à CreateRecipeScreen
    const updatedRecipe = {
      title,
      description,
      category,
      difficulty,
      prepTime: parseInt(prepTime),
      cookTime: parseInt(cookTime),
      totalTime: parseInt(prepTime) + parseInt(cookTime),
      servings: parseInt(servings),
      imageUrl,
      ingredients,
      steps,
    };

    try {
      await updateRecipe(recipeId, updatedRecipe);
      Alert.alert('Succès', 'Recette mise à jour avec succès');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Erreur', error.message);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Chargement...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Supprimer le texte non wrapper OU le mettre dans un <Text> */}
      <Text style={styles.title}>Modifier la recette</Text>
      {/* Ajouter le formulaire ici */}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 20,
  },
});