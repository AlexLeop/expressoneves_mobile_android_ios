/**
 * Polyfill para URL (necessário para Hermes/Supabase)
 * 
 * O Hermes não implementa completamente a API URL, especificamente URL.protocol
 * Este polyfill adiciona as propriedades necessárias antes de qualquer uso
 */

// Polyfill para URL (necessário para Hermes/Supabase)
// O Hermes não implementa URL.protocol completamente
if (typeof URL !== 'undefined' && URL.prototype) {
  // Adicionar protocol se não existir
  if (!('protocol' in URL.prototype)) {
    Object.defineProperty(URL.prototype, 'protocol', {
      get: function() {
        try {
          const match = this.href.match(/^([^:]+):/);
          return match ? match[1] + ':' : 'https:';
        } catch (e) {
          return 'https:';
        }
      },
      configurable: true,
      enumerable: true,
    });
  }
  
  // Adicionar outros métodos/propriedades que podem estar faltando
  if (!('hostname' in URL.prototype)) {
    Object.defineProperty(URL.prototype, 'hostname', {
      get: function() {
        try {
          const match = this.href.match(/^https?:\/\/([^\/:]+)/);
          return match ? match[1] : '';
        } catch (e) {
          return '';
        }
      },
      configurable: true,
      enumerable: true,
    });
  }
  
  // Adicionar origin se não existir
  if (!('origin' in URL.prototype)) {
    Object.defineProperty(URL.prototype, 'origin', {
      get: function() {
        try {
          const protocol = this.protocol || 'https:';
          const hostname = this.hostname || '';
          const port = this.port ? `:${this.port}` : '';
          return `${protocol}//${hostname}${port}`;
        } catch (e) {
          return '';
        }
      },
      configurable: true,
      enumerable: true,
    });
  }
}

