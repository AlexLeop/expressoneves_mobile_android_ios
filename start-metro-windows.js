#!/usr/bin/env node

/**
 * Script para iniciar Metro bundler no Windows com watch mode desabilitado
 * Este script força o uso de polling ao invés de watch mode para evitar erros no Windows
 */

// Configurar variáveis de ambiente ANTES de importar qualquer módulo do Metro
if (process.platform === 'win32') {
  // Desabilitar watchman completamente
  process.env.WATCHMAN_DISABLE = '1';
  process.env.METRO_USE_POLLING = '1';
  process.env.METRO_DISABLE_FILE_WATCHING = '1';
  process.env.CI = 'true';
  process.env.WATCHMAN = '';
  process.env.METRO_POLLING_INTERVAL = '1000';
  process.env.USE_WATCHMAN = 'false';
  
  // Remover variáveis relacionadas ao watchman
  delete process.env.WATCHMAN_SOCK;
  delete process.env.WATCHMAN_ROOT;
  
  // Interceptar require do metro-file-map ANTES de qualquer importação
  const Module = require('module');
  const originalRequire = Module.prototype.require;
  
  Module.prototype.require = function(id) {
    const module = originalRequire.apply(this, arguments);
    
    // Interceptar metro-file-map e forçar useWatchman: false
    if (id === 'metro-file-map') {
      // O metro-file-map exporta uma classe, precisamos interceptar sua criação
      if (module && typeof module === 'function') {
        const OriginalFileMap = module;
        // Criar uma função wrapper que força useWatchman: false
        const WrappedFileMap = function(options) {
          const modifiedOptions = {
            ...(options || {}),
            useWatchman: false,
          };
          return new OriginalFileMap(modifiedOptions);
        };
        // Copiar propriedades estáticas
        Object.setPrototypeOf(WrappedFileMap, OriginalFileMap);
        Object.assign(WrappedFileMap, OriginalFileMap);
        return WrappedFileMap;
      } else if (module && module.default) {
        const OriginalFileMap = module.default;
        module.default = function(options) {
          const modifiedOptions = {
            ...(options || {}),
            useWatchman: false,
          };
          return new OriginalFileMap(modifiedOptions);
        };
        Object.setPrototypeOf(module.default, OriginalFileMap);
        Object.assign(module.default, OriginalFileMap);
      }
    }
    
    return module;
  };
}

// Importar e executar o CLI do React Native
require('@react-native-community/cli/build/bin.js');

