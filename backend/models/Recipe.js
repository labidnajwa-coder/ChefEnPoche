const mongoose = require('mongoose');

const ingredientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Le nom de l\'ingrédient est requis']
  },
  quantity: {
    type: Number,
    required: [true, 'La quantité est requise'],
    min: [0, 'La quantité ne peut pas être négative']
  },
  unit: {
    type: String,
    default: 'unités'
  }
});

const stepSchema = new mongoose.Schema({
  order: {
    type: Number,
    required: [true, 'L\'ordre de l\'étape est requis'],
    min: [1, 'L\'ordre doit être supérieur à 0']
  },
  description: {
    type: String,
    required: [true, 'La description de l\'étape est requise'],
    trim: true
  },
  timer: {
    type: Number,
    min: [0, 'Le minuteur ne peut pas être négatif']
  }
});

const recipeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Le titre est requis'],
    trim: true,
    maxlength: [100, 'Le titre ne peut pas dépasser 100 caractères']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'La description ne peut pas dépasser 500 caractères']
  },
  category: {
    type: String,
    enum: {
      values: ['entree', 'plat', 'dessert', 'boisson'],
      message: 'Catégorie invalide'
    },
    default: 'plat'
  },
  difficulty: {
    type: String,
    enum: {
      values: ['facile', 'moyen', 'difficile'],
      message: 'Difficulté invalide'
    },
    default: 'facile'
  },
  prepTime: {
    type: Number,
    required: [true, 'Le temps de préparation est requis'],
    min: [0, 'Le temps de préparation ne peut pas être négatif']
  },
  cookTime: {
    type: Number,
    default: 0,
    min: [0, 'Le temps de cuisson ne peut pas être négatif']
  },
  totalTime: {
    type: Number,
    default: function() {
      return (this.prepTime || 0) + (this.cookTime || 0);
    }
  },
  servings: {
    type: Number,
    default: 2,
    min: [1, 'Le nombre de portions doit être au moins 1']
  },
  imageUrl: {
    type: String,
    default: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&fit=crop'
  },
  ingredients: [ingredientSchema],
  steps: [stepSchema],
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'L\'auteur est requis']
  },
  rating: {
    type: Number,
    default: 4.0,
    min: [0, 'La note ne peut pas être inférieure à 0'],
    max: [5, 'La note ne peut pas dépasser 5']
  },
  reviews: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rating: {
      type: Number,
      min: 0,
      max: 5
    },
    comment: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  views: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Calcul automatique du totalTime avant sauvegarde
recipeSchema.pre('save', function(next) {
  this.totalTime = (this.prepTime || 0) + (this.cookTime || 0);
  next();
});

// Index pour les recherches
recipeSchema.index({ title: 'text', description: 'text' });
recipeSchema.index({ category: 1, difficulty: 1 });
recipeSchema.index({ author: 1 });
recipeSchema.index({ rating: -1 });

module.exports = mongoose.model('Recipe', recipeSchema);