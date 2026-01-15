// screens/RecipeDetailScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image, // IMPORTANT: Image doit être ici
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native'; // Tout est importé de react-native
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useRecipes } from '../context/RecipeContext';

export default function RecipeDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute(); 
  const { recipeId } = route.params;
  
  const { getRecipe } = useRecipes();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ingredients');
  const [timerModalVisible, setTimerModalVisible] = useState(false);
  const [currentTimer, setCurrentTimer] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isCookingMode, setIsCookingMode] = useState(false);

  useEffect(() => {
    const loadRecipe = () => {
      if (recipeId) {
        const recipeData = getRecipe(recipeId);
        setRecipe(recipeData);
        setLoading(false);
      } else {
        navigation.goBack();
      }
    };
    
    loadRecipe();
    
    const unsubscribe = navigation.addListener('focus', loadRecipe);
    
    return unsubscribe;
  }, [recipeId, navigation, getRecipe]);

  const startTimer = (minutes) => {
    setCurrentTimer({
      minutes: minutes,
      seconds: minutes * 60,
      isRunning: true,
    });
    setTimerModalVisible(true);
  };

  const getDifficultyColor = (difficulty) => {
    switch(difficulty) {
      case 'facile': return '#2Ecc71';
      case 'moyen': return '#f39c12';
      case 'difficile': return '#e74c3c';
      default: return '#95a5a6';
    }
  };

  useEffect(() => {
    let interval;
    if (currentTimer && currentTimer.isRunning && currentTimer.seconds > 0) {
      interval = setInterval(() => {
        setCurrentTimer(prev => ({
          ...prev,
          seconds: prev.seconds - 1
        }));
      }, 1000);
    } else if (currentTimer && currentTimer.seconds === 0) {
      setCurrentTimer(prev => ({ ...prev, isRunning: false }));
      Alert.alert('⏰ Minuterie', 'Le minuteur est terminé !');
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [currentTimer]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Ionicons name="restaurant" size={50} color="#FF6B35" />
        <Text style={styles.loadingText}>Chargement de la recette...</Text>
      </View>
    );
  }

  if (!recipe) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="sad-outline" size={50} color="#e74c3c" />
        <Text style={styles.errorText}>Recette non trouvée</Text>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Retour aux recettes</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const CookingMode = () => (
    <View style={styles.cookingModeContainer}>
      <View style={styles.cookingHeader}>
        <TouchableOpacity onPress={() => setIsCookingMode(false)}>
          <Ionicons name="arrow-back" size={24} color="#2D3436" />
        </TouchableOpacity>
        <Text style={styles.cookingTitle}>Mode Cuisine</Text>
        <TouchableOpacity onPress={() => startTimer(5)}>
          <Ionicons name="timer-outline" size={24} color="#FF6B35" />
        </TouchableOpacity>
      </View>

      <View style={styles.cookingContent}>
        <Text style={styles.stepNumber}>Étape {currentStep + 1}/{recipe.steps.length}</Text>
        
        <View style={styles.stepCard}>
          <Text style={styles.stepDescription}>
            {recipe.steps[currentStep]?.description || 'Description non disponible'}
          </Text>
        </View>

        {recipe.steps[currentStep]?.timer && (
          <TouchableOpacity 
            style={styles.timerButton}
            onPress={() => startTimer(recipe.steps[currentStep].timer)}
          >
            <Ionicons name="timer-outline" size={20} color="#fff" />
            <Text style={styles.timerButtonText}>
              Démarrer le minuteur ({recipe.steps[currentStep].timer} min)
            </Text>
          </TouchableOpacity>
        )}

        <View style={styles.cookingControls}>
          <TouchableOpacity
            style={[
              styles.controlButton,
              currentStep === 0 && styles.controlButtonDisabled,
            ]}
            onPress={() => setCurrentStep(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0}
          >
            <Ionicons name="arrow-back" size={20} color={currentStep === 0 ? '#ccc' : '#2D3436'} />
            <Text style={[
              styles.controlButtonText,
              currentStep === 0 && styles.controlButtonTextDisabled,
            ]}>Précédent</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.controlButton,
              styles.controlButtonPrimary,
              currentStep === recipe.steps.length - 1 && styles.controlButtonSuccess,
            ]}
            onPress={() => {
              if (currentStep < recipe.steps.length - 1) {
                setCurrentStep(currentStep + 1);
              } else {
                setIsCookingMode(false);
                Alert.alert('🎉 Félicitations', 'Recette terminée avec succès !');
              }
            }}
          >
            <Ionicons 
              name={currentStep === recipe.steps.length - 1 ? "checkmark" : "arrow-forward"} 
              size={20} 
              color="#fff" 
            />
            <Text style={styles.controlButtonTextPrimary}>
              {currentStep === recipe.steps.length - 1 ? 'Terminer' : 'Suivant'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const NormalView = () => (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.backButtonContainer}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButtonIcon}
        >
          <Ionicons name="arrow-back" size={24} color="#2D3436" />
        </TouchableOpacity>
      </View>

      {/* Utilisation du composant Image */}
      <Image 
        source={{ uri: recipe.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400' }} 
        style={styles.recipeImage}
        defaultSource={{ uri: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400' }}
      />

      <View style={styles.recipeHeader}>
        <View style={styles.recipeMeta}>
          <View style={[
            styles.difficultyBadge,
            { backgroundColor: getDifficultyColor(recipe.difficulty) }
          ]}>
            <Text style={styles.difficultyText}>{recipe.difficulty}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={16} color="#666" />
            <Text style={styles.metaText}>{recipe.totalTime || (recipe.prepTime || 0) + (recipe.cookTime || 0)} min</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="people-outline" size={16} color="#666" />
            <Text style={styles.metaText}>{recipe.servings || 2} pers.</Text>
          </View>
        </View>
        
        <Text style={styles.recipeTitle}>{recipe.title || 'Recette sans titre'}</Text>
        <Text style={styles.recipeDescription}>{recipe.description || 'Aucune description'}</Text>
        
        <View style={styles.authorContainer}>
          <Ionicons name="person-circle-outline" size={20} color="#95a5a6" />
          <Text style={styles.authorText}>Par {recipe.author || 'Anonyme'}</Text>
        </View>
      </View>

      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'ingredients' && styles.tabActive]}
          onPress={() => setActiveTab('ingredients')}
        >
          <Text style={[styles.tabText, activeTab === 'ingredients' && styles.tabTextActive]}>
            Ingrédients
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'steps' && styles.tabActive]}
          onPress={() => setActiveTab('steps')}
        >
          <Text style={[styles.tabText, activeTab === 'steps' && styles.tabTextActive]}>
            Préparation
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.contentContainer}>
        {activeTab === 'ingredients' ? (
          <View style={styles.ingredientsContainer}>
            {(recipe.ingredients || []).map((ingredient, index) => (
              <View key={index} style={styles.ingredientItem}>
                <View style={styles.ingredientBullet} />
                <Text style={styles.ingredientText}>
                  <Text style={styles.ingredientQuantity}>
                    {ingredient.quantity || 1} {ingredient.unit || 'unités'}
                  </Text>
                  {' '}{ingredient.name || 'Ingrédient sans nom'}
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.stepsContainer}>
            {(recipe.steps || []).map((step, index) => (
              <View key={index} style={styles.stepItem}>
                <View style={styles.stepNumberContainer}>
                  <Text style={styles.stepNumber}>{step.order || index + 1}</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={styles.stepDescription}>{step.description || 'Étape sans description'}</Text>
                  {step.timer && (
                    <TouchableOpacity 
                      style={styles.stepTimer}
                      onPress={() => startTimer(step.timer)}
                    >
                      <Ionicons name="timer-outline" size={16} color="#FF6B35" />
                      <Text style={styles.stepTimerText}>{step.timer} min</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={styles.actionsContainer}>
        <TouchableOpacity 
          style={styles.startCookingButton}
          onPress={() => setIsCookingMode(true)}
        >
          <Ionicons name="play" size={20} color="#fff" />
          <Text style={styles.startCookingButtonText}>Commencer la cuisine</Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={timerModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setTimerModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>⏰ Minuterie</Text>
            {currentTimer && (
              <View style={styles.timerDisplay}>
                <Text style={styles.timerTime}>
                  {Math.floor(currentTimer.seconds / 60)}:{(currentTimer.seconds % 60).toString().padStart(2, '0')}
                </Text>
                <Text style={styles.timerStatus}>
                  {currentTimer.isRunning ? 'En cours...' : 'Terminé'}
                </Text>
              </View>
            )}
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => setTimerModalVisible(false)}
              >
                <Text style={styles.modalButtonTextSecondary}>Fermer</Text>
              </TouchableOpacity>
              {currentTimer?.isRunning && (
                <TouchableOpacity 
                  style={[styles.modalButton, styles.modalButtonPrimary]}
                  onPress={() => setCurrentTimer(prev => ({ ...prev, isRunning: false }))}
                >
                  <Text style={styles.modalButtonTextPrimary}>Arrêter</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );

  return isCookingMode ? <CookingMode /> : <NormalView />;
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
    marginTop: 20,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 20,
  },
  errorText: {
    marginTop: 20,
    fontSize: 18,
    color: '#e74c3c',
    fontWeight: '600',
  },
  backButton: {
    marginTop: 30,
    backgroundColor: '#FF6B35',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  backButtonContainer: {
    position: 'absolute',
    top: 10,
    left: 10,
    zIndex: 10,
  },
  backButtonIcon: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 20,
    padding: 8,
  },
  recipeImage: {
    width: '100%',
    height: 250,
  },
  recipeHeader: {
    padding: 20,
    backgroundColor: '#fff',
  },
  recipeMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  difficultyBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 12,
  },
  difficultyText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  metaText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  recipeTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 8,
  },
  recipeDescription: {
    fontSize: 16,
    color: '#636E72',
    lineHeight: 24,
    marginBottom: 16,
  },
  authorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  authorText: {
    fontSize: 14,
    color: '#95a5a6',
    marginLeft: 8,
    fontStyle: 'italic',
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: '#FF6B35',
  },
  tabText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#FF6B35',
    fontWeight: '600',
  },
  contentContainer: {
    backgroundColor: '#fff',
    padding: 20,
  },
  ingredientsContainer: {
    paddingVertical: 8,
  },
  ingredientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  ingredientBullet: {
    width: 8,
    height: 8,
    backgroundColor: '#FF6B35',
    borderRadius: 4,
    marginRight: 12,
  },
  ingredientText: {
    fontSize: 16,
    color: '#2D3436',
    lineHeight: 24,
  },
  ingredientQuantity: {
    fontWeight: '600',
    color: '#FF6B35',
  },
  stepsContainer: {
    paddingVertical: 8,
  },
  stepItem: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  stepNumberContainer: {
    width: 32,
    height: 32,
    backgroundColor: '#FF6B35',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stepNumber: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  stepContent: {
    flex: 1,
  },
  stepDescription: {
    fontSize: 16,
    color: '#2D3436',
    lineHeight: 24,
    marginBottom: 8,
  },
  stepTimer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF0EB',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  stepTimerText: {
    fontSize: 14,
    color: '#FF6B35',
    fontWeight: '600',
    marginLeft: 4,
  },
  actionsContainer: {
    padding: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  startCookingButton: {
    backgroundColor: '#FF6B35',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
  },
  startCookingButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  cookingModeContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  cookingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  cookingTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2D3436',
  },
  cookingContent: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  stepNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B35',
    textAlign: 'center',
    marginBottom: 32,
  },
  stepCard: {
    backgroundColor: '#F8F9FA',
    padding: 24,
    borderRadius: 16,
    marginBottom: 24,
  },
  stepDescription: {
    fontSize: 20,
    color: '#2D3436',
    lineHeight: 32,
    textAlign: 'center',
  },
  timerButton: {
    backgroundColor: '#FF6B35',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 32,
  },
  timerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  cookingControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  controlButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#F8F9FA',
    marginHorizontal: 8,
  },
  controlButtonDisabled: {
    opacity: 0.5,
  },
  controlButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginLeft: 8,
  },
  controlButtonTextDisabled: {
    color: '#ccc',
  },
  controlButtonPrimary: {
    backgroundColor: '#FF6B35',
  },
  controlButtonSuccess: {
    backgroundColor: '#2Ecc71',
  },
  controlButtonTextPrimary: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    width: '80%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: 24,
  },
  timerDisplay: {
    alignItems: 'center',
    marginVertical: 24,
  },
  timerTime: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FF6B35',
    marginBottom: 10,
  },
  timerStatus: {
    fontSize: 16,
    color: '#666',
    fontStyle: 'italic',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  modalButtonSecondary: {
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  modalButtonPrimary: {
    backgroundColor: '#FF6B35',
  },
  modalButtonTextSecondary: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  modalButtonTextPrimary: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});