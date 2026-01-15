const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

// Modèles
const User = require('../models/User');
const Recipe = require('../models/Recipe');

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

// Récupérer les recettes d'un utilisateur
router.get('/:userId/recipes', async (req, res) => {
  try {
    const { userId } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ error: 'ID utilisateur invalide' });
    }

    const recipes = await Recipe.find({ author: userId })
      .populate('author', 'username avatar')
      .sort({ createdAt: -1 });

    res.json(recipes);
  } catch (error) {
    console.error('Erreur lors de la récupération des recettes:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer les favoris d'un utilisateur
router.get('/:userId/favorites', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;

    // Vérifier que l'utilisateur demande ses propres favoris
    if (userId !== req.userId.toString()) {
      return res.status(403).json({ error: 'Non autorisé' });
    }

    const user = await User.findById(userId)
      .populate({
        path: 'favorites',
        populate: {
          path: 'author',
          select: 'username avatar'
        }
      });

    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    res.json(user.favorites);
  } catch (error) {
    console.error('Erreur lors de la récupération des favoris:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Statistiques utilisateur
router.get('/:userId/stats', async (req, res) => {
  try {
    const { userId } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ error: 'ID utilisateur invalide' });
    }

    const [recipeCount, favoriteCount, totalViews, avgRating] = await Promise.all([
      Recipe.countDocuments({ author: userId }),
      User.findById(userId).select('favorites').then(user => user?.favorites?.length || 0),
      Recipe.aggregate([
        { $match: { author: new mongoose.Types.ObjectId(userId) } },
        { $group: { _id: null, totalViews: { $sum: '$views' } } }
      ]),
      Recipe.aggregate([
        { $match: { author: new mongoose.Types.ObjectId(userId) } },
        { $group: { _id: null, avgRating: { $avg: '$rating' } } }
      ])
    ]);

    res.json({
      recipeCount,
      favoriteCount,
      totalViews: totalViews[0]?.totalViews || 0,
      avgRating: avgRating[0]?.avgRating || 0
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Rechercher des utilisateurs
router.get('/search/:username', async (req, res) => {
  try {
    const { username } = req.params;
    
    const users = await User.find({
      username: { $regex: username, $options: 'i' }
    })
    .select('-password')
    .limit(10);

    res.json(users);
  } catch (error) {
    console.error('Erreur lors de la recherche d\'utilisateurs:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;