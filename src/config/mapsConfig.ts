/**
 * Configuração do Google Maps API
 * 
 * IMPORTANTE: Configure a API Key no arquivo .env
 * A chave também deve ser configurada no AndroidManifest.xml via BuildConfig
 */

import Config from 'react-native-config';

// Carregar API Key de variáveis de ambiente
// IMPORTANTE: Configure GOOGLE_MAPS_API_KEY no arquivo .env
export const GOOGLE_MAPS_API_KEY = Config.GOOGLE_MAPS_API_KEY || '';

// Validação da API Key
if (!GOOGLE_MAPS_API_KEY) {
  const errorMessage = 
    '❌ ERRO CRÍTICO: GOOGLE_MAPS_API_KEY deve ser configurada!\n' +
    'Crie um arquivo .env na raiz do projeto com:\n' +
    'GOOGLE_MAPS_API_KEY=sua_chave_aqui';
  
  if (__DEV__) {
    console.error(errorMessage);
  }
  
  // Em produção, não quebrar o app, mas avisar
  if (!__DEV__) {
    console.warn('⚠️ Google Maps API Key não configurada. Mapas podem não funcionar.');
  }
}

