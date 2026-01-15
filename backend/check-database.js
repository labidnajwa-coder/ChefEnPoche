// backend/check-database.js
const mongoose = require('mongoose');
require('dotenv').config();

async function checkDatabase() {
  try {
    console.log('🔍 Vérification de la connexion à MongoDB...');
    
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/chefenpoche', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('✅ MongoDB connecté avec succès!');
    
    // Vérifier les collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('\n📂 Collections existantes:');
    collections.forEach(col => console.log(`   - ${col.name}`));
    
    // Modèles
    const User = require('./models/User');
    const Recipe = require('./models/Recipe');
    
    const userCount = await User.countDocuments();
    const recipeCount = await Recipe.countDocuments();
    
    console.log(`\n📊 Statistiques:`);
    console.log(`   Utilisateurs: ${userCount}`);
    console.log(`   Recettes: ${recipeCount}`);
    
    // Afficher les utilisateurs avec gestion des valeurs manquantes
    if (userCount > 0) {
      console.log(`\n👥 Derniers utilisateurs:`);
      const users = await User.find().sort({ createdAt: -1 }).limit(5);
      users.forEach((user, index) => {
        console.log(`   ${index + 1}. ${user.username || 'Sans nom'} (${user.email || 'Sans email'})`);
        if (!user.username) {
          console.log(`      ⚠️  ATTENTION: Cet utilisateur n'a pas de username!`);
        }
      });
    }
    
    // Afficher les recettes avec gestion des valeurs manquantes
    if (recipeCount > 0) {
      console.log(`\n🍽️  Dernières recettes:`);
      const recipes = await Recipe.find()
        .populate('author', 'username email')
        .sort({ createdAt: -1 })
        .limit(5);
      
      recipes.forEach((recipe, index) => {
        const authorName = recipe.author?.username || recipe.author?.email || 'Auteur inconnu';
        console.log(`   ${index + 1}. "${recipe.title || 'Sans titre'}" par ${authorName}`);
      });
    }
    
    // Vérifier les problèmes de données
    console.log(`\n🔍 Vérification des problèmes de données:`);
    
    // Utilisateurs sans username
    const usersWithoutUsername = await User.countDocuments({ username: { $exists: false } });
    if (usersWithoutUsername > 0) {
      console.log(`   ⚠️  ${usersWithoutUsername} utilisateur(s) sans username`);
    }
    
    // Utilisateurs sans email
    const usersWithoutEmail = await User.countDocuments({ email: { $exists: false } });
    if (usersWithoutEmail > 0) {
      console.log(`   ⚠️  ${usersWithoutEmail} utilisateur(s) sans email`);
    }
    
    // Recettes sans titre
    const recipesWithoutTitle = await Recipe.countDocuments({ title: { $exists: false } });
    if (recipesWithoutTitle > 0) {
      console.log(`   ⚠️  ${recipesWithoutTitle} recette(s) sans titre`);
    }
    
    console.log('\n✅ Vérification terminée avec succès!');
    console.log('\n💡 RECOMMANDATIONS:');
    console.log('   1. Vérifiez les utilisateurs sans username');
    console.log('   2. Utilisez npm run test-api pour tester l\'API');
    console.log('   3. Utilisez npm run dev pour démarrer le serveur');
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    console.error('\n🔧 Dépannage:');
    console.error('1. Vérifiez que MongoDB est en cours d\'exécution');
    console.error('2. Vérifiez les fichiers de modèles dans ./models/');
    process.exit(1);
  }
}

checkDatabase();