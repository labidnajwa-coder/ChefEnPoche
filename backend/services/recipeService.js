const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

// Modèles
const Recipe = require('../models/Recipe');
const User = require('../models/User');

// Middleware d'authentification
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Accès non autorisé' });
    }

    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (error) {
    console.error('Erreur authentification:', error);
    return res.status(401).json({ error: 'Token invalide' });
  }
};

// Récupérer toutes les recettes avec filtres
router.get('/', async (req, res) => {
  try {
    const { 
      category, 
      difficulty, 
      search, 
      author, 
      limit = 20, 
      page = 1,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Construire le filtre
    const filter = {};

    if (category && category !== 'tous') {
      filter.category = category;
    }

    if (difficulty && difficulty !== 'tous') {
      filter.difficulty = difficulty;
    }

    if (author && mongoose.Types.ObjectId.isValid(author)) {
      filter.author = author;
    }

    if (search) {
      filter.$text = { $search: search };
    }

    // Options de tri
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Exécuter la requête
    const recipes = await Recipe.find(filter)
      .populate('author', 'username avatar')
      .sort(sortOptions)
      .limit(parseInt(limit))
      .skip(skip);

    // Compter le total
    const total = await Recipe.countDocuments(filter);

    res.json({
      recipes,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des recettes:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer une recette par ID
router.get('/:id', async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id)
      .populate('author', 'username avatar')
      .populate('reviews.user', 'username avatar');

    if (!recipe) {
      return res.status(404).json({ error: 'Recette non trouvée' });
    }

    // Incrémenter le compteur de vues
    recipe.views += 1;
    await recipe.save();

    res.json(recipe);
  } catch (error) {
    console.error('Erreur lors de la récupération de la recette:', error);
    
    if (error instanceof mongoose.Error.CastError) {
      return res.status(400).json({ error: 'ID de recette invalide' });
    }
    
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Créer une recette (protégé)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      difficulty,
      prepTime,
      cookTime,
      servings,
      imageUrl,
      ingredients,
      steps
    } = req.body;

    console.log('Création de recette par utilisateur:', req.userId);

    // Validation
    if (!title) {
      return res.status(400).json({ error: 'Le titre est requis' });
    }

    if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
      return res.status(400).json({ error: 'Au moins un ingrédient est requis' });
    }

    if (!steps || !Array.isArray(steps) || steps.length === 0) {
      return res.status(400).json({ error: 'Au moins une étape est requise' });
    }

    // Calculer le temps total
    const totalTime = (parseInt(prepTime) || 0) + (parseInt(cookTime) || 0);

    // Créer la recette
    const recipe = await Recipe.create({
      title,
      description,
      category: category || 'plat',
      difficulty: difficulty || 'facile',
      prepTime: parseInt(prepTime) || 0,
      cookTime: parseInt(cookTime) || 0,
      totalTime,
      servings: parseInt(servings) || 2,
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400',
      ingredients: ingredients.map((ing, index) => ({
        name: ing.name,
        quantity: parseInt(ing.quantity) || 1,
        unit: ing.unit || 'unités'
      })),
      steps: steps.map((step, index) => ({
        order: index + 1,
        description: step.description,
        timer: step.timer || null
      })),
      author: req.userId
    });

    // Ajouter la recette à la liste de l'utilisateur
    await User.findByIdAndUpdate(req.userId, {
      $push: { recipesCreated: recipe._id }
    });

    // Récupérer la recette avec les informations de l'auteur
    const populatedRecipe = await Recipe.findById(recipe._id)
      .populate('author', 'username avatar');

    console.log('Recette créée avec succès:', recipe._id);

    res.status(201).json(populatedRecipe);

  } catch (error) {
    console.error('Erreur lors de la création de la recette:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ error: errors.join(', ') });
    }
    
    res.status(500).json({ 
      error: 'Erreur lors de la création de la recette',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Mettre à jour une recette (protégé)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      return res.status(404).json({ error: 'Recette non trouvée' });
    }

    // Vérifier que l'utilisateur est l'auteur
    if (recipe.author.toString() !== req.userId.toString()) {
      return res.status(403).json({ error: 'Non autorisé à modifier cette recette' });
    }

    // Mettre à jour la recette
    const updatedRecipe = await Recipe.findByIdAndUpdate(
      req.params.id,
      {
        ...req.body,
        updatedAt: Date.now(),
        totalTime: (req.body.prepTime || recipe.prepTime) + (req.body.cookTime || recipe.cookTime)
      },
      { new: true, runValidators: true }
    ).populate('author', 'username avatar');

    res.json(updatedRecipe);

  } catch (error) {
    console.error('Erreur lors de la mise à jour de la recette:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ error: errors.join(', ') });
    }
    
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Supprimer une recette (protégé)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      return res.status(404).json({ error: 'Recette non trouvée' });
    }

    // Vérifier que l'utilisateur est l'auteur
    if (recipe.author.toString() !== req.userId.toString()) {
      return res.status(403).json({ error: 'Non autorisé à supprimer cette recette' });
    }

    // Supprimer la recette
    await recipe.deleteOne();

    // Retirer la recette de la liste de l'utilisateur
    await User.findByIdAndUpdate(req.userId, {
      $pull: { recipesCreated: recipe._id }
    });

    // Retirer la recette des favoris de tous les utilisateurs
    await User.updateMany(
      { favorites: recipe._id },
      { $pull: { favorites: recipe._id } }
    );

    res.json({ message: 'Recette supprimée avec succès' });

  } catch (error) {
    console.error('Erreur lors de la suppression de la recette:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Ajouter un avis (protégé)
router.post('/:id/reviews', authenticateToken, async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (!rating || rating < 0 || rating > 5) {
      return res.status(400).json({ error: 'La note doit être entre 0 et 5' });
    }

    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      return res.status(404).json({ error: 'Recette non trouvée' });
    }

    // Vérifier si l'utilisateur a déjà noté
    const alreadyReviewed = recipe.reviews.find(
      review => review.user.toString() === req.userId.toString()
    );

    if (alreadyReviewed) {
      return res.status(400).json({ error: 'Vous avez déjà noté cette recette' });
    }

    // Ajouter l'avis
    const review = {
      user: req.userId,
      rating: Number(rating),
      comment
    };

    recipe.reviews.push(review);

    // Recalculer la note moyenne
    const totalRating = recipe.reviews.reduce((sum, review) => sum + review.rating, 0);
    recipe.rating = totalRating / recipe.reviews.length;

    await recipe.save();

    // Récupérer la recette mise à jour
    const updatedRecipe = await Recipe.findById(req.params.id)
      .populate('reviews.user', 'username avatar');

    res.status(201).json({
      message: 'Avis ajouté avec succès',
      recipe: updatedRecipe
    });

  } catch (error) {
    console.error('Erreur lors de l\'ajout de l\'avis:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Ajouter/retirer des favoris (protégé)
router.post('/:id/favorite', authenticateToken, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      return res.status(404).json({ error: 'Recette non trouvée' });
    }

    const user = await User.findById(req.userId);
    const isFavorite = user.favorites.includes(recipe._id);

    if (isFavorite) {
      // Retirer des favoris
      user.favorites.pull(recipe._id);
      await user.save();
      res.json({ 
        message: 'Recette retirée des favoris',
        isFavorite: false 
      });
    } else {
      // Ajouter aux favoris
      user.favorites.push(recipe._id);
      await user.save();
      res.json({ 
        message: 'Recette ajoutée aux favoris',
        isFavorite: true 
      });
    }

  } catch (error) {
    console.error('Erreur lors de la gestion des favoris:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer les recettes populaires
router.get('/featured/popular', async (req, res) => {
  try {
    const recipes = await Recipe.find()
      .sort({ rating: -1, views: -1 })
      .limit(6)
      .populate('author', 'username avatar');

    res.json(recipes);
  } catch (error) {
    console.error('Erreur lors de la récupération des recettes populaires:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer les recettes récentes
router.get('/featured/recent', async (req, res) => {
  try {
    const recipes = await Recipe.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .populate('author', 'username avatar');

    res.json(recipes);
  } catch (error) {
    console.error('Erreur lors de la récupération des recettes récentes:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer les recettes rapides
router.get('/featured/quick', async (req, res) => {
  try {
    const recipes = await Recipe.find({ totalTime: { $lte: 30 } })
      .sort({ totalTime: 1 })
      .limit(6)
      .populate('author', 'username avatar');

    res.json(recipes);
  } catch (error) {
    console.error('Erreur lors de la récupération des recettes rapides:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;