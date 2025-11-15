/**
 * Store de autenticação usando Zustand
 */

import { create } from 'zustand';
import { supabase } from '../config/supabase';
import { Motoboy } from '../types';

interface AuthState {
  user: any | null;
  motoboy: Motoboy | null;
  session: any | null;
  loading: boolean;
  initialized: boolean;
  
  // Actions
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  loadMotoboy: () => Promise<void>;
  updateSession: (session: any) => void;
  initialize: () => Promise<void>;
  updateDisponibilidade: (disponivel: boolean) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  motoboy: null,
  session: null,
  loading: false,
  initialized: false,

  signIn: async (email: string, password: string) => {
    set({ loading: true });
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      set({
        user: data.user,
        session: data.session,
        loading: false,
      });

      // Carregar dados do motoboy
      await get().loadMotoboy();
    } catch (error: any) {
      set({ loading: false });
      throw error;
    }
  },

  signOut: async () => {
    set({ loading: true });
    try {
      await supabase.auth.signOut();
      set({
        user: null,
        motoboy: null,
        session: null,
        loading: false,
      });
    } catch (error: any) {
      set({ loading: false });
      throw error;
    }
  },

  loadMotoboy: async () => {
    try {
      const { user } = get();
      if (!user) {
        console.warn('Usuário não autenticado, não é possível carregar motoboy');
        return;
      }

      // Buscar profile (timeout configurado globalmente no Supabase)
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('motoboy_id')
        .eq('id', user.id)
        .maybeSingle();
      
      const profile = profileData;

      if (profileError) {
        console.error('Erro ao buscar profile:', profileError);
        return; // Não relançar erro para não travar
      }

      if (!profile || !profile.motoboy_id) {
        console.warn('Usuário não tem motoboy_id associado no profile');
        return;
      }

      // Buscar dados do motoboy (timeout configurado globalmente no Supabase)
      const { data: motoboyData, error: motoboyError } = await supabase
        .from('motoboys')
        .select('*')
        .eq('id', profile.motoboy_id)
        .maybeSingle();
      
      const motoboy = motoboyData;

      if (motoboyError) {
        console.error('Erro ao buscar motoboy:', motoboyError);
        return; // Não relançar erro
      }

      if (!motoboy) {
        console.warn('Motoboy não encontrado com ID:', profile.motoboy_id);
        return;
      }

      set({ motoboy });
    } catch (error: any) {
      console.error('Erro ao carregar motoboy:', error);
      // Não relança o erro para evitar quebrar o fluxo do app
    }
  },

  updateSession: (session: any) => {
    set({ session, user: session?.user || null });
  },

  initialize: async () => {
    try {
      set({ loading: true });

      // Verificar se supabase está disponível e configurado corretamente
      if (!supabase || !supabase.auth) {
        console.warn('Supabase não está disponível - app funcionará em modo offline');
        set({ initialized: true, loading: false });
        return;
      }

      // Verificar se as credenciais são válidas (não são placeholders)
      // Importar Config para verificar se está configurado
      let Config: any = {};
      try {
        Config = require('react-native-config').default || {};
      } catch (e) {
        // Config não disponível
      }
      
      const hasValidConfig = Config.SUPABASE_URL && Config.SUPABASE_ANON_KEY && 
                            !Config.SUPABASE_URL.includes('placeholder') &&
                            !Config.SUPABASE_ANON_KEY.includes('placeholder');
      
      if (!hasValidConfig) {
        console.warn('Supabase não configurado - app funcionará em modo offline');
        set({ initialized: true, loading: false });
        return;
      }

      // Usar Promise.race com timeout para evitar travamento
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Timeout na inicialização')), 10000);
      });

      // Verificar sessão existente (com tratamento de erro para evitar travamento)
      let data: any = null;
      let error: any = null;
      
      try {
        const sessionPromise = supabase.auth.getSession();
        const { data: sessionData, error: sessionError } = await Promise.race([
          sessionPromise,
          timeoutPromise,
        ]) as any;
        data = sessionData;
        error = sessionError;
      } catch (err: any) {
        console.warn('Erro ao obter sessão:', err);
        // Continuar mesmo com erro para não travar o app
        error = err;
      }
      
      if (error && !error.message?.includes('Timeout')) {
        console.warn('Erro ao obter sessão:', error);
      }
      
      const session = data?.session;
      
      if (session) {
        set({
          session,
          user: session.user,
        });
        
        // Carregar dados do motoboy de forma assíncrona sem bloquear
        setTimeout(async () => {
          try {
            await get().loadMotoboy();
          } catch (motoboyError) {
            console.warn('Erro ao carregar motoboy na inicialização:', motoboyError);
          }
        }, 100);
      }

      // Escutar mudanças de autenticação (não bloquear)
      setTimeout(() => {
        try {
          supabase.auth.onAuthStateChange((_event, session) => {
            get().updateSession(session);
            if (session) {
              get().loadMotoboy().catch((err) => {
                console.warn('Erro ao carregar motoboy:', err);
              });
            } else {
              set({ motoboy: null });
            }
          });
        } catch (err) {
          console.warn('Erro ao configurar listener de auth:', err);
        }
      }, 200);

      set({ initialized: true, loading: false });
    } catch (error: any) {
      console.error('Erro ao inicializar auth:', error);
      set({ initialized: true, loading: false });
    }
  },

  updateDisponibilidade: (disponivel: boolean) => {
    const { motoboy } = get();
    if (motoboy) {
      set({
        motoboy: {
          ...motoboy,
          ativo: disponivel,
        },
      });
    }
  },
}));

