/**
 * Hook para gerenciar localização GPS do motoboy
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import Geolocation from '@react-native-community/geolocation';
import { Platform, PermissionsAndroid } from 'react-native';
import { supabase } from '../../config/supabase';
import { useAuthStore } from '../../store/authStore';

interface Location {
  latitude: number;
  longitude: number;
  timestamp: number;
}

interface UseLocationOptions {
  enabled?: boolean;
  updateInterval?: number; // em milissegundos (padrão: 30000 = 30s)
  autoUpdate?: boolean; // se deve atualizar automaticamente no servidor
}

export const useLocation = (options: UseLocationOptions = {}) => {
  const { enabled = true, updateInterval = 30000, autoUpdate = true } = options;
  const { motoboy } = useAuthStore();

  const [location, setLocation] = useState<Location | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  const watchIdRef = useRef<number | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const locationRef = useRef<Location | null>(null); // Ref para acessar location atual no setInterval

  // Solicitar permissões
  const requestPermissions = useCallback(async (): Promise<boolean> => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Permissão de Localização',
            message: 'O aplicativo precisa acessar sua localização para rastreamento GPS.',
            buttonNeutral: 'Perguntar depois',
            buttonNegative: 'Cancelar',
            buttonPositive: 'OK',
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.error('Erro ao solicitar permissão:', err);
        return false;
      }
    }
    return true; // iOS solicita automaticamente
  }, []);

  // Obter localização atual
  const getCurrentLocation = useCallback(async (): Promise<Location | null> => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) {
      setError('Permissão de localização negada');
      return null;
    }

    return new Promise((resolve) => {
      setLoading(true);
      Geolocation.getCurrentPosition(
        (position) => {
          const loc: Location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            timestamp: position.timestamp,
          };
          setLocation(loc);
          setError(null);
          setLoading(false);
          resolve(loc);
        },
        (err) => {
          setError(err.message);
          setLoading(false);
          resolve(null);
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0,
        }
      );
    });
  }, [requestPermissions]);

  // Atualizar localização no servidor
  const updateLocationOnServer = useCallback(
    async (loc: Location, entregaId?: string) => {
      if (!motoboy?.id || !autoUpdate) return;

      try {
        await supabase.functions.invoke('atualizar-localizacao', {
          body: {
            motoboy_id: motoboy.id,
            latitude: loc.latitude,
            longitude: loc.longitude,
            entrega_id: entregaId,
          },
        });
      } catch (err) {
        console.error('Erro ao atualizar localização no servidor:', err);
      }
    },
    [motoboy, autoUpdate]
  );

  // Iniciar rastreamento contínuo
  const startTracking = useCallback(() => {
    if (!enabled) return;

    // Limpar tracking anterior
    if (watchIdRef.current !== null) {
      Geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    requestPermissions().then((hasPermission) => {
      if (!hasPermission) {
        setError('Permissão de localização negada');
        return;
      }

      // Watch position para atualizações contínuas
      watchIdRef.current = Geolocation.watchPosition(
        (position) => {
          const loc: Location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            timestamp: position.timestamp,
          };
          locationRef.current = loc; // Atualizar ref
          setLocation(loc);
          setError(null);
        },
        (err) => {
          setError(err.message);
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 5000, // Aceitar dados com até 5 segundos de idade
          distanceFilter: 10, // Atualizar apenas se mover 10 metros
        }
      );

      // Atualizar no servidor periodicamente (usar localização do watch ao invés de getCurrentLocation)
      intervalRef.current = setInterval(async () => {
        // Usar a ref para acessar a localização atual sem causar recriações
        const currentLoc = locationRef.current;
        if (currentLoc) {
          await updateLocationOnServer(currentLoc);
        }
      }, updateInterval);
    });
  }, [enabled, updateInterval, updateLocationOnServer, requestPermissions]);

  // Parar rastreamento
  const stopTracking = useCallback(() => {
    if (watchIdRef.current !== null) {
      Geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Efeito para iniciar/parar tracking
  useEffect(() => {
    if (enabled) {
      startTracking();
    } else {
      stopTracking();
    }

    return () => {
      stopTracking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]); // Removido startTracking e stopTracking das dependências para evitar recriações

  return {
    location,
    error,
    loading,
    getCurrentLocation,
    startTracking,
    stopTracking,
    updateLocationOnServer,
  };
};

