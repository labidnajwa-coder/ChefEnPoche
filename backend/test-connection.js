const axios = require('axios');

const API_URL = 'http://localhost:3000/api';

async function testConnection() {
  console.log('🧪 Test de connexion à l\'API...\n');

  try {
    // Test de santé
    console.log('1. Test de santé (/api/health):');
    const healthResponse = await axios.get(`${API_URL}/health`);
    console.log(`   ✅ Status: ${healthResponse.data.status}`);
    console.log(`   📊 DB: ${healthResponse.data.db}`);
    console.log(`   🕐 Time: ${healthResponse.data.timestamp}\n`);

    // Test d'inscription
    console.log('2. Test d\'inscription (/api/auth/register):');
    try {
      const registerData = {
        username: `testuser_${Date.now()}`,
        email: `test_${Date.now()}@chefenpoche.com`,
        password: 'test123'
      };
      
      const registerResponse = await axios.post(`${API_URL}/auth/register`, registerData);
      console.log(`   ✅ Inscription réussie:`);
      console.log(`      Utilisateur: ${registerResponse.data.username}`);
      console.log(`      Email: ${registerResponse.data.email}`);
      console.log(`      Token: ${registerResponse.data.token ? '✓' : '✗'}\n`);
      
      const token = registerResponse.data.token;

      // Test de connexion
      console.log('3. Test de connexion (/api/auth/login):');
      const loginResponse = await axios.post(`${API_URL}/auth/login`, {
        email: registerData.email,
        password: 'test123'
      });
      console.log(`   ✅ Connexion réussie:`);
      console.log(`      Utilisateur: ${loginResponse.data.username}\n`);

      // Test de profil protégé
      console.log('4. Test de profil (/api/auth/profile):');
      const profileResponse = await axios.get(`${API_URL}/auth/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log(`   ✅ Profil récupéré:`);
      console.log(`      ID: ${profileResponse.data._id}`);
      console.log(`      Avatar: ${profileResponse.data.avatar ? '✓' : '✗'}\n`);

      // Test de création de recette
      console.log('5. Test de création de recette (/api/recipes):');
      const recipeData = {
        title: 'Test Recette',
        description: 'Une recette de test',
        category: 'plat',
        difficulty: 'facile',
        prepTime: 15,
        cookTime: 10,
        servings: 2,
        ingredients: [
          { name: 'Ingrédient 1', quantity: 100, unit: 'g' },
          { name: 'Ingrédient 2', quantity: 2, unit: 'unités' }
        ],
        steps: [
          { order: 1, description: 'Étape 1' },
          { order: 2, description: 'Étape 2' }
        ]
      };
      
      const recipeResponse = await axios.post(`${API_URL}/recipes`, recipeData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log(`   ✅ Recette créée:`);
      console.log(`      Titre: ${recipeResponse.data.title}`);
      console.log(`      Auteur: ${recipeResponse.data.author.username}\n`);

      // Test de récupération des recettes
      console.log('6. Test de récupération des recettes (/api/recipes):');
      const recipesResponse = await axios.get(`${API_URL}/recipes`);
      console.log(`   ✅ ${recipesResponse.data.recipes.length} recette(s) trouvée(s)\n`);

      console.log('🎉 Tous les tests ont réussi!');
      console.log('\n📋 Résumé:');
      console.log('   ✓ Connexion MongoDB');
      console.log('   ✓ API santé');
      console.log('   ✓ Inscription utilisateur');
      console.log('   ✓ Connexion utilisateur');
      console.log('   ✓ Accès profil protégé');
      console.log('   ✓ Création recette');
      console.log('   ✓ Récupération recettes');

    } catch (error) {
      console.log(`   ❌ Erreur: ${error.response?.data?.error || error.message}`);
    }

  } catch (error) {
    console.log(`❌ Échec du test: ${error.message}`);
    console.log(`Vérifiez que le serveur est en cours d'exécution sur ${API_URL}`);
  }
}

testConnection();