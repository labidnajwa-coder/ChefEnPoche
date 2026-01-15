// ChefEnPoche/services/api.js
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Détection automatique de l'URL
const getApiBaseUrl = () => {
  // Pour émulateur Android
  if (Platform.OS === 'android') {
    return 'http://192.168.11.105:3000/api';
  }
  
  // Pour simulateur iOS
  if (Platform.OS === 'ios') {
    return 'http://localhost:3000/api';
  }
  
  // Pour téléphone physique - À MODIFIER
  return 'http://192.168.1.100:3000/api';
};

const API_BASE_URL = getApiBaseUrl();

console.log(`🌐 API configurée pour ${Platform.OS}: ${API_BASE_URL}`);

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Intercepteur pour le token
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.warn('⚠️ Erreur token:', error.message);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur pour les réponses
api.interceptors.response.use(
  (response) => {
    console.log(`✅ ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('❌ Erreur API:', {
      url: error.config?.url,
      status: error.response?.status,
      message: error.message
    });
    
    // Gérer les erreurs 401 (non autorisé)
    if (error.response?.status === 401) {
      console.log('🔒 Session expirée, déconnexion...');
      AsyncStorage.removeItem('userToken').catch(() => {});
      AsyncStorage.removeItem('userData').catch(() => {});
    }
    
    return Promise.reject({
      message: error.response?.data?.error || error.message || 'Erreur de connexion',
      status: error.response?.status,
      data: error.response?.data
    });
  }
);

// Fonction de test de connexion
export const testConnection = async () => {
  try {
    console.log('🧪 Test de connexion API...');
    const response = await api.get('/health', { timeout: 5000 });
    console.log('✅ API connectée:', response.data);
    return { success: true, data: response.data };
  } catch (error) {
    console.error('❌ API non disponible:', error.message);
    
    let suggestion = 'Vérifiez que:';
    suggestion += '\n1. Le backend est en cours d\'exécution (npm run dev)';
    suggestion += '\n2. Le port 3000 est accessible';
    suggestion += `\n3. L\'URL ${API_BASE_URL} est correcte`;
    
    if (API_BASE_URL.includes('192.168.1.100')) {
      suggestion += '\n\n💡 Remplacez 192.168.1.100 par votre IP locale:';
      suggestion += '\n- Windows: ipconfig';
      suggestion += '\n- macOS/Linux: ifconfig';
    }
    
    return { 
      success: false, 
      error: error.message,
      suggestion,
      url: API_BASE_URL
    };
  }
};

export default api;