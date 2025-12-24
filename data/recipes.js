// data/recipes.js
let recipes = [
  {
    id: '1',
    title: 'Pâtes Carbonara',
    description: 'Une recette italienne classique, crémeuse et délicieuse',
    category: 'plat',
    difficulty: 'moyen',
    prepTime: 10,
    cookTime: 15,
    totalTime: 25,
    servings: 4,
    imageUrl: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=400',
    ingredients: [
      { id: '1', name: 'Spaghetti', quantity: 400, unit: 'g' },
      { id: '2', name: 'Lardons', quantity: 200, unit: 'g' },
      { id: '3', name: 'Œufs', quantity: 4, unit: 'unités' },
      { id: '4', name: 'Parmesan râpé', quantity: 100, unit: 'g' },
      { id: '5', name: 'Crème fraîche', quantity: 20, unit: 'cl' },
    ],
    steps: [
      { order: 1, description: 'Faire cuire les pâtes dans l\'eau bouillante salée' },
      { order: 2, description: 'Pendant ce temps, faire revenir les lardons à la poêle' },
      { order: 3, description: 'Dans un bol, battre les œufs avec la crème et le parmesan' },
      { order: 4, description: 'Égoutter les pâtes et les mélanger avec les lardons' },
      { order: 5, description: 'Ajouter le mélange œufs-crème hors du feu et servir' },
    ],
    author: 'Chef EnPoche',
    rating: 4.5,
  },
  {
    id: '2',
    title: 'Salade César',
    description: 'Une salade fraîche et croquante',
    category: 'entree',
    difficulty: 'facile',
    prepTime: 15,
    cookTime: 0,
    totalTime: 15,
    servings: 2,
    imageUrl: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400',
    ingredients: [
      { id: '1', name: 'Poulet', quantity: 300, unit: 'g' },
      { id: '2', name: 'Salade romaine', quantity: 1, unit: 'unités' },
      { id: '3', name: 'Pain de mie', quantity: 2, unit: 'tranches' },
      { id: '4', name: 'Parmesan', quantity: 50, unit: 'g' },
    ],
    steps: [
      { order: 1, description: 'Faire griller le poulet' },
      { order: 2, description: 'Préparer la salade' },
      { order: 3, description: 'Faire les croûtons' },
      { order: 4, description: 'Assembler et servir' },
    ],
    author: 'Chef EnPoche',
    rating: 4.0,
  },
  {
    id: '3',
    title: 'Brownies au chocolat',
    description: 'Un dessert riche et moelleux',
    category: 'dessert',
    difficulty: 'facile',
    prepTime: 15,
    cookTime: 25,
    totalTime: 40,
    servings: 8,
    imageUrl: 'https://images.unsplash.com/photo-1564355808539-22fda35bed7e?w=400',
    ingredients: [
      { id: '1', name: 'Chocolat noir', quantity: 200, unit: 'g' },
      { id: '2', name: 'Beurre', quantity: 150, unit: 'g' },
      { id: '3', name: 'Sucre', quantity: 200, unit: 'g' },
      { id: '4', name: 'Œufs', quantity: 3, unit: 'unités' },
      { id: '5', name: 'Farine', quantity: 100, unit: 'g' },
    ],
    steps: [
      { order: 1, description: 'Faire fondre le chocolat avec le beurre' },
      { order: 2, description: 'Ajouter le sucre et mélanger' },
      { order: 3, description: 'Incorporer les œufs un par un' },
      { order: 4, description: 'Ajouter la farine et mélanger délicatement' },
      { order: 5, description: 'Cuire au four 25 minutes à 180°C' },
    ],
    author: 'Chef EnPoche',
    rating: 4.8,
  },
];

// Fonctions pour manipuler les recettes
export const getRecipes = () => [...recipes];

export const addRecipe = (newRecipe) => {
  const recipeWithId = {
    ...newRecipe,
    id: Date.now().toString(), // ID unique basé sur le timestamp
    rating: 4.0, // Note par défaut
  };
  recipes.push(recipeWithId);
  return recipeWithId;
};

export const getRecipeById = (id) => {
  return recipes.find(recipe => recipe.id === id);
};

export default recipes;