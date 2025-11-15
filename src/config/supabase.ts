/**
 * Configuração do Supabase para o aplicativo mobile
 * 
 * IMPORTANTE: Configure as variáveis de ambiente antes de usar
 * - SUPABASE_URL: URL do seu projeto Supabase
 * - SUPABASE_ANON_KEY: Chave anônima do Supabase
 */

// CRÍTICO: Polyfill para URL ANTES de importar Supabase
// O Hermes não implementa URL.protocol, que é necessário para o Supabase
import 'react-native-url-polyfill/auto';

import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Carregar credenciais de variáveis de ambiente de forma segura
// IMPORTANTE: Configure as variáveis no arquivo .env
let Config: any = {};
try {
  Config = require('react-native-config').default || {};
} catch (e) {
  // react-native-config não disponível - continuar sem ele
  console.warn('react-native-config não disponível:', e.message);
}

const SUPABASE_URL = Config.SUPABASE_URL || '';
const SUPABASE_ANON_KEY = Config.SUPABASE_ANON_KEY || '';

// Validação de credenciais - não lançar erro para não crashar o app
// Apenas avisar e usar valores vazios (o app funcionará em modo offline)
if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  const errorMessage = 
    '⚠️ AVISO: SUPABASE_URL e SUPABASE_ANON_KEY não estão configuradas!\n' +
    'O app funcionará em modo offline. Para habilitar Supabase, crie um arquivo .env com:\n' +
    'SUPABASE_URL=https://seu-projeto.supabase.co\n' +
    'SUPABASE_ANON_KEY=sua_chave_aqui';
  
  if (__DEV__) {
    console.warn(errorMessage);
  }
  
  // NÃO lançar erro - permitir que o app inicie mesmo sem Supabase
  // O app pode funcionar em modo offline ou com dados mock
}

// Configuração do cliente Supabase com opções para React Native/Hermes
// Usar valores padrão se não estiverem configurados (para evitar crash)
// IMPORTANTE: Se não estiver configurado, o cliente será criado mas não funcionará
// O app deve verificar se está configurado antes de usar
const supabaseUrl = SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseKey = SUPABASE_ANON_KEY || 'placeholder-key';

// Criar cliente Supabase (mesmo com valores placeholder para não crashar)
// Os métodos que usam o Supabase devem verificar se está configurado
export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    flowType: 'pkce', // Usar PKCE para melhor compatibilidade
  },
  global: {
    headers: {
      'X-Client-Info': 'react-native@0.82.1',
    },
    // Timeout aumentado para conexões lentas (20 segundos)
    fetch: (url, options = {}) => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 20000);
      
      return fetch(url, {
        ...options,
        signal: controller.signal,
      }).finally(() => {
        clearTimeout(timeoutId);
      });
    },
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

// Tipos para TypeScript
export type Database = {
  public: {
    Tables: {
      motoboys: {
        Row: {
          id: string;
          empresa_id: string | null;
          nome: string;
          cpf: string | null;
          cnh: string | null;
          telefone: string | null;
          email: string | null;
          endereco: any;
          ativo: boolean;
          status: string | null;
          localizacao_atual: any;
          veiculo: any;
          documentos: any;
          contato_emergencia: any;
          dados_bancarios: any;
          created_at: string;
          updated_at: string;
        };
      };
      pedidos: {
        Row: {
          id: string;
          empresa_id: string | null;
          loja_id: string;
          numero_pedido: string;
          plataforma_pedido_id: string | null;
          origem: string;
          cliente: any;
          itens: any[];
          valor_total: number;
          valor_frete: number;
          status: string;
          motoboy_id: string | null;
          entrega_id: string | null;
          distancia_km: number | null;
          distancia_calculada: number | null;
          taxa_entrega_calculada: number | null;
          tem_retorno: boolean | null;
          data_hora_pedido: string | null;
          data_hora_entrega: string | null;
          observacoes: string | null;
          dados_ifood: any;
          created_at: string;
          updated_at: string;
        };
      };
      entregas: {
        Row: {
          id: string;
          empresa_id: string | null;
          pedido_id: string;
          motoboy_id: string;
          status: string;
          data_saida: string | null;
          data_entrega: string | null;
          valor_frete: number | null;
          observacoes: string | null;
          rota: any;
          localizacao_atual: any;
          created_at: string;
          updated_at: string;
        };
      };
      jornadas: {
        Row: {
          id: string;
          empresa_id: string | null;
          motoboy_id: string;
          loja_id: string | null;
          data: string;
          hora_inicio: string | null;
          hora_fim: string | null;
          status: string;
          entregas_realizadas: number | null;
          valor_diaria: number | null;
          valor_corridas: number | null;
          valor_total: number | null;
          created_at: string;
          updated_at: string;
        };
      };
      escalas: {
        Row: {
          id: string;
          loja_id: string;
          empresa_id: string | null;
          data_escala: string;
          hora_inicio: string;
          hora_fim: string;
          total_vagas: number;
          vagas_preenchidas: number;
          status: string;
          valor_diaria: number | null;
          created_at: string;
          updated_at: string;
        };
      };
      vagas_escala: {
        Row: {
          id: string;
          escala_id: string;
          motoboy_id: string | null;
          ordem_prioridade: number;
          status: string;
          data_notificacao: string | null;
          data_resposta: string | null;
          data_aceite: string | null;
          distancia_km: number | null;
          score_prioridade: number | null;
          motivo_recusa: string | null;
        };
      };
    };
  };
};

