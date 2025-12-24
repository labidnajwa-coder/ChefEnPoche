import React, { createContext, useState, useContext } from 'react';
import { getRecipes, addRecipe } from '../data/recipes';

const RecipeContext = createContext();

export const useRecipes = () => {
  const context = useContext(RecipeContext);
  if (!context) {
    throw new Error('useRecipes must be used within a RecipeProvider');
  }
  return context;
};

export const RecipeProvider = ({ children }) => {
  const [recipes, setRecipes] = useState(getRecipes());

  const createRecipe = (recipeData) => {
    const newRecipe = addRecipe(recipeData);
    setRecipes([...recipes, newRecipe]);
    return newRecipe;
  };

  const getRecipe = (id) => {
    return recipes.find(recipe => recipe.id === id);
  };

  const getUserRecipes = (author) => {
    return recipes.filter(recipe => recipe.author === author);
  };

  return (
    <RecipeContext.Provider value={{
      recipes,
      createRecipe,
      getRecipe,
      getUserRecipes,
    }}>
      {children}
    </RecipeContext.Provider>
  );
};