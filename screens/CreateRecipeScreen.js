import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image, // ✅ Doit être ici (si vous avez une prévisualisation)
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRecipes } from '../context/RecipeContext';
import { useAuth } from '../context/AuthContext';

export default function CreateRecipeScreen({ navigation }) {
  const { createRecipe } = useRecipes();
  const { user } = useAuth();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('plat');
  const [difficulty, setDifficulty] = useState('facile');
  const [prepTime, setPrepTime] = useState('15');
  const [cookTime, setCookTime] = useState('0');
  const [servings, setServings] = useState('2');
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400');
  const [ingredients, setIngredients] = useState(['']);
  const [steps, setSteps] = useState(['']);

  const addIngredient = () => {
    setIngredients([...ingredients, '']);
  };

  const updateIngredient = (index, value) => {
    const newIngredients = [...ingredients];
    newIngredients[index] = value;
    setIngredients(newIngredients);
  };

  const removeIngredient = (index) => {
    if (ingredients.length > 1) {
      const newIngredients = ingredients.filter((_, i) => i !== index);
      setIngredients(newIngredients);
    }
  };

  const addStep = () => {
    setSteps([...steps, '']);
  };

  const updateStep = (index, value) => {
    const newSteps = [...steps];
    newSteps[index] = value;
    setSteps(newSteps);
  };

  const removeStep = (index) => {
    if (steps.length > 1) {
      const newSteps = steps.filter((_, i) => i !== index);
      setSteps(newSteps);
    }
  };

  const handleSubmit = () => {
    // Validation
    if (!title.trim()) {
      Alert.alert('Erreur', 'Le titre est requis');
      return;
    }

    if (ingredients.some(ing => !ing.trim())) {
      Alert.alert('Erreur', 'Tous les ingrédients doivent avoir un nom');
      return;
    }

    if (steps.some(step => !step.trim())) {
      Alert.alert('Erreur', 'Toutes les étapes doivent avoir une description');
      return;
    }

    // Vérifier si l'utilisateur est connecté
    if (!user) {
      Alert.alert('Erreur', 'Vous devez être connecté pour créer une recette');
      navigation.navigate('Login');
      return;
    }

    // Préparer les données de la recette
    const recipeData = {
      title: title.trim(),
      description: description.trim(),
      category,
      difficulty,
      prepTime: parseInt(prepTime) || 0,
      cookTime: parseInt(cookTime) || 0,
      totalTime: (parseInt(prepTime) || 0) + (parseInt(cookTime) || 0),
      servings: parseInt(servings) || 2,
      imageUrl: imageUrl.trim() || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400',
      ingredients: ingredients
        .filter(ing => ing.trim())
        .map((ing, index) => ({
          id: (index + 1).toString(),
          name: ing.trim(),
          quantity: 1,
          unit: 'unités',
        })),
      steps: steps
        .filter(step => step.trim())
        .map((step, index) => ({
          order: index + 1,
          description: step.trim(),
        })),
      author: user.name || user.email,
      authorId: user.id,
      createdAt: new Date().toISOString(),
      rating: 4.0,
    };

    // Créer la recette
    const newRecipe = createRecipe(recipeData);

    // Afficher le message de succès et naviguer
    Alert.alert(
      'Succès',
      'Recette créée avec succès !',
      [
        { 
          text: 'Voir la recette', 
          onPress: () => {
            navigation.navigate('RecipeDetail', { recipeId: newRecipe.id });
          }
        },
        { 
          text: 'Retour aux recettes', 
          onPress: () => {
            navigation.navigate('Recipes');
          },
          style: 'cancel'
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#2D3436" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nouvelle recette</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.form}>
        {/* Titre */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Titre *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Pâtes Carbonara"
            value={title}
            onChangeText={setTitle}
          />
        </View>

        {/* Description */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Décrivez votre recette..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Catégorie et difficulté */}
        <View style={styles.row}>
          <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
            <Text style={styles.label}>Catégorie</Text>
            <View style={styles.pickerContainer}>
              <Ionicons name="fast-food" size={20} color="#666" style={styles.pickerIcon} />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
                {['entree', 'plat', 'dessert', 'boisson'].map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.categoryButton,
                      category === cat && styles.categoryButtonActive,
                    ]}
                    onPress={() => setCategory(cat)}
                  >
                    <Text style={[
                      styles.categoryButtonText,
                      category === cat && styles.categoryButtonTextActive,
                    ]}>
                      {cat === 'entree' ? 'Entrée' : 
                       cat === 'plat' ? 'Plat' : 
                       cat === 'dessert' ? 'Dessert' : 'Boisson'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>

          <View style={[styles.inputGroup, { flex: 1 }]}>
            <Text style={styles.label}>Difficulté</Text>
            <View style={styles.pickerContainer}>
              <Ionicons name="speedometer" size={20} color="#666" style={styles.pickerIcon} />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
                {['facile', 'moyen', 'difficile'].map((diff) => (
                  <TouchableOpacity
                    key={diff}
                    style={[
                      styles.difficultyButton,
                      difficulty === diff && styles[`difficultyButton${diff.charAt(0).toUpperCase() + diff.slice(1)}`],
                    ]}
                    onPress={() => setDifficulty(diff)}
                  >
                    <Text style={[
                      styles.difficultyButtonText,
                      difficulty === diff && styles.difficultyButtonTextActive,
                    ]}>
                      {diff}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        </View>

        {/* Temps et portions */}
        <View style={styles.row}>
          <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
            <Text style={styles.label}>Préparation (min)</Text>
            <View style={styles.numberInputContainer}>
              <Ionicons name="time-outline" size={20} color="#666" />
              <TextInput
                style={styles.numberInput}
                value={prepTime}
                onChangeText={setPrepTime}
                keyboardType="numeric"
                placeholder="15"
              />
            </View>
          </View>

          <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
            <Text style={styles.label}>Cuisson (min)</Text>
            <View style={styles.numberInputContainer}>
              <Ionicons name="flame" size={20} color="#666" />
              <TextInput
                style={styles.numberInput}
                value={cookTime}
                onChangeText={setCookTime}
                keyboardType="numeric"
                placeholder="0"
              />
            </View>
          </View>

          <View style={[styles.inputGroup, { flex: 1 }]}>
            <Text style={styles.label}>Portions</Text>
            <View style={styles.numberInputContainer}>
              <Ionicons name="people-outline" size={20} color="#666" />
              <TextInput
                style={styles.numberInput}
                value={servings}
                onChangeText={setServings}
                keyboardType="numeric"
                placeholder="2"
              />
            </View>
          </View>
        </View>

        {/* URL de l'image */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Image (URL)</Text>
  <View style={styles.inputContainer}>
    <Ionicons name="image-outline" size={20} color="#666" style={styles.inputIcon} />
    <TextInput
      style={[styles.input, { paddingLeft: 10, flex: 1 }]}
      placeholder="https://exemple.com/image.jpg"
      value={imageUrl}
      onChangeText={setImageUrl}
      keyboardType="url"
      autoCapitalize="none"
    />
  </View>
  
  {/* Prévisualisation de l'image */}
  {imageUrl ? (
    <View style={styles.imagePreviewContainer}>
      <Text style={styles.previewLabel}>Aperçu :</Text>
      <Image 
        source={{ uri: imageUrl }} 
        style={styles.imagePreview}
        resizeMode="cover"
      />
      <TouchableOpacity 
        style={styles.changeImageButton}
        onPress={() => {
          Alert.alert(
            'Changer l\'image',
            'Entrez une nouvelle URL d\'image :',
            [
              { text: 'Annuler', style: 'cancel' },
              { 
                text: 'OK', 
                onPress: () => {
                  // Laisser l'utilisateur entrer une nouvelle URL
                  // Vous pourriez ajouter un modal ou une alerte ici
                }
              }
            ]
          );
        }}
      >
        <Text style={styles.changeImageText}>Changer l'image</Text>
      </TouchableOpacity>
    </View>
  ) : (
    <Text style={styles.imageHint}>
      Laissez vide pour utiliser une image par défaut
    </Text>
  )}
        </View>

        {/* Ingrédients */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Ingrédients *</Text>
            <TouchableOpacity onPress={addIngredient} style={styles.addButton}>
              <Ionicons name="add-circle" size={24} color="#FF6B35" />
              <Text style={styles.addButtonText}>Ajouter</Text>
            </TouchableOpacity>
          </View>
          
          {ingredients.map((ingredient, index) => (
            <View key={index} style={styles.listItem}>
              <View style={styles.bullet} />
              <TextInput
                style={styles.listInput}
                placeholder={`Ingrédient ${index + 1} (ex: 200g de farine)`}
                value={ingredient}
                onChangeText={(value) => updateIngredient(index, value)}
              />
              {ingredients.length > 1 && (
                <TouchableOpacity 
                  onPress={() => removeIngredient(index)}
                  style={styles.removeButton}
                >
                  <Ionicons name="close-circle" size={20} color="#e74c3c" />
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        {/* Étapes de préparation */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Préparation *</Text>
            <TouchableOpacity onPress={addStep} style={styles.addButton}>
              <Ionicons name="add-circle" size={24} color="#FF6B35" />
              <Text style={styles.addButtonText}>Ajouter</Text>
            </TouchableOpacity>
          </View>
          
          {steps.map((step, index) => (
            <View key={index} style={styles.stepItem}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{index + 1}</Text>
              </View>
              <TextInput
                style={[styles.listInput, styles.stepInput]}
                placeholder={`Étape ${index + 1} (ex: Préchauffer le four à 180°C)`}
                value={step}
                onChangeText={(value) => updateStep(index, value)}
                multiline
                numberOfLines={2}
              />
              {steps.length > 1 && (
                <TouchableOpacity 
                  onPress={() => removeStep(index)}
                  style={styles.removeButton}
                >
                  <Ionicons name="close-circle" size={20} color="#e74c3c" />
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        {/* Bouton de soumission */}
        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <Ionicons name="checkmark-circle" size={24} color="#fff" />
          <Text style={styles.submitButtonText}>Créer la recette</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2D3436',
  },
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  pickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  pickerIcon: {
    marginRight: 10,
  },
  categoryScroll: {
    flex: 1,
  },
  categoryButton: {
    paddingHorizontal: 15,
    paddingVertical: 6,
    backgroundColor: '#F8F9FA',
    borderRadius: 20,
    marginRight: 8,
  },
  categoryButtonActive: {
    backgroundColor: '#FF6B35',
  },
  categoryButtonText: {
    fontSize: 14,
    color: '#666',
  },
  categoryButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  difficultyButton: {
    paddingHorizontal: 15,
    paddingVertical: 6,
    backgroundColor: '#F8F9FA',
    borderRadius: 20,
    marginRight: 8,
  },
  difficultyButtonFacile: {
    backgroundColor: '#2Ecc71',
  },
  difficultyButtonMoyen: {
    backgroundColor: '#f39c12',
  },
  difficultyButtonDifficile: {
    backgroundColor: '#e74c3c',
  },
  difficultyButtonText: {
    fontSize: 14,
    color: '#666',
  },
  difficultyButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  numberInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    paddingHorizontal: 15,
  },
  numberInput: {
    flex: 1,
    paddingVertical: 12,
    paddingLeft: 10,
    fontSize: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
  },
  inputIcon: {
    marginLeft: 15,
  },
  section: {
    marginBottom: 30,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D3436',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FF6B35',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  bullet: {
    width: 8,
    height: 8,
    backgroundColor: '#FF6B35',
    borderRadius: 4,
    marginRight: 10,
  },
  listInput: {
    flex: 1,
    fontSize: 16,
    padding: 0,
  },
  removeButton: {
    padding: 5,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
  },
  stepNumber: {
    width: 30,
    height: 30,
    backgroundColor: '#FF6B35',
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    marginTop: 2,
  },
  stepNumberText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  stepInput: {
    flex: 1,
    minHeight: 40,
    padding: 0,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF6B35',
    borderRadius: 10,
    paddingVertical: 18,
    marginTop: 20,
    marginBottom: 40,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },

  // Ajoutez à la fin de vos styles :

imagePreviewContainer: {
  marginTop: 15,
  alignItems: 'center',
},
previewLabel: {
  fontSize: 14,
  color: '#666',
  marginBottom: 8,
  alignSelf: 'flex-start',
},
imagePreview: {
  width: '100%',
  height: 150,
  borderRadius: 10,
  marginBottom: 10,
},
changeImageButton: {
  backgroundColor: '#F8F9FA',
  paddingHorizontal: 15,
  paddingVertical: 8,
  borderRadius: 8,
  borderWidth: 1,
  borderColor: '#e0e0e0',
},
changeImageText: {
  color: '#666',
  fontSize: 14,
},
imageHint: {
  fontSize: 12,
  color: '#95a5a6',
  fontStyle: 'italic',
  marginTop: 8,
},
});