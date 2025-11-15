/**
 * @format
 * Expresso Neves - Aplicativo do Motoboy
 */

// IMPORTANTE: Inicializar Sentry ANTES de qualquer outra importação
// Isso garante que erros durante a inicialização sejam capturados
// Tornar react-native-config opcional para evitar crashes se não estiver configurado
let Config = {};
try {
  Config = require('react-native-config').default || {};
} catch (e) {
  // react-native-config não disponível ou não configurado - continuar sem ele
  console.warn('react-native-config não disponível:', e.message);
}

// Configurar Sentry apenas se DSN estiver configurado
const SENTRY_DSN = Config.SENTRY_DSN || '';
if (SENTRY_DSN) {
  try {
    const Sentry = require('@sentry/react-native');
    Sentry.init({
      dsn: SENTRY_DSN,
      // Habilitar apenas em produção para não poluir logs em desenvolvimento
      enabled: !__DEV__,
      // Configurações de ambiente
      environment: Config.ENV || 'development',
      // Capturar erros nativos
      enableNative: true,
      // Capturar erros JavaScript
      enableNativeCrashHandling: true,
      // Configurações de performance
      tracesSampleRate: __DEV__ ? 1.0 : 0.1, // 100% em dev, 10% em produção
      // Configurações de release
      release: `expresso-neves-motoboy@${require('./package.json').version}`,
      // Filtros de erro
      beforeSend(event, hint) {
        // Filtrar erros conhecidos que não são críticos
        if (event.exception) {
          const error = hint.originalException;
          // Ignorar erros de conexão em desenvolvimento
          if (__DEV__ && error?.message?.includes('Network request failed')) {
            return null;
          }
        }
        return event;
      },
    });
  } catch (e) {
    // Sentry não disponível - continuar sem ele
    console.warn('Sentry não disponível:', e.message);
  }
}

// IMPORTANTE: Carregar polyfill de URL ANTES de qualquer outra importação
// Isso é necessário porque o Hermes não implementa URL.protocol completamente
import 'react-native-url-polyfill/auto';

import {AppRegistry, View, Text} from 'react-native';
import appJson from './app.json';

// Tratamento de erros global para capturar erros durante a inicialização
const originalErrorHandler = global.ErrorUtils?.getGlobalHandler?.();

global.ErrorUtils?.setGlobalHandler?.((error, isFatal) => {
  console.error('Erro capturado:', error, 'Fatal:', isFatal);
  if (originalErrorHandler) {
    originalErrorHandler(error, isFatal);
  }
});

// CRÍTICO: Importar App diretamente - versão simplificada que sempre funciona
import App from './src/App';

// Registrar o componente principal
// CRÍTICO: O componente registrado DEVE sempre retornar um componente válido
// Nunca pode retornar null ou undefined, caso contrário causa "Cannot add a null child view to a ViewGroup"
AppRegistry.registerComponent(appJson.name, () => App);
console.log('Componente registrado com sucesso:', appJson.name);

