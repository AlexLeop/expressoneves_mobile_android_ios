/**
 * Serviço para obter rotas usando Google Directions API
 */

import { GOOGLE_MAPS_API_KEY } from '../config/mapsConfig';

export interface RouteCoordinates {
  latitude: number;
  longitude: number;
}

export interface DirectionsResponse {
  routes: {
    overview_polyline: {
      points: string;
    };
    legs: Array<{
      distance: { text: string; value: number };
      duration: { text: string; value: number };
      steps: Array<{
        polyline: { points: string };
      }>;
    }>;
  }[];
}

/**
 * Decodifica uma string de polyline do Google Maps
 */
const decodePolyline = (encoded: string): RouteCoordinates[] => {
  const poly = [];
  let index = 0;
  const len = encoded.length;
  let lat = 0;
  let lng = 0;

  while (index < len) {
    let b;
    let shift = 0;
    let result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlat = result & 1 ? ~(result >> 1) : result >> 1;
    lat += dlat;

    shift = 0;
    result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlng = result & 1 ? ~(result >> 1) : result >> 1;
    lng += dlng;

    poly.push({
      latitude: lat * 1e-5,
      longitude: lng * 1e-5,
    });
  }

  return poly;
};

/**
 * Obtém a rota entre dois pontos usando Google Directions API
 */
export const getRoute = async (
  origin: RouteCoordinates,
  destination: RouteCoordinates,
): Promise<RouteCoordinates[]> => {
  if (!GOOGLE_MAPS_API_KEY || GOOGLE_MAPS_API_KEY.trim() === '') {
    // Silenciosamente retorna rota direta sem aviso (já que pode ser intencional)
    return [origin, destination];
  }

  try {
    const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin.latitude},${origin.longitude}&destination=${destination.latitude},${destination.longitude}&key=${GOOGLE_MAPS_API_KEY}&language=pt-BR`;

    const response = await fetch(url);
    const data: DirectionsResponse = await response.json();

    if (data.routes && data.routes.length > 0) {
      const encodedPolyline = data.routes[0].overview_polyline.points;
      return decodePolyline(encodedPolyline);
    }

    // Fallback: retorna rota direta se não conseguir obter rota
    return [origin, destination];
  } catch (error) {
    console.error('Erro ao obter rota:', error);
    // Fallback: retorna rota direta em caso de erro
    return [origin, destination];
  }
};

/**
 * Geocodifica um endereço para coordenadas
 */
export const geocodeAddress = async (address: string): Promise<RouteCoordinates | null> => {
  if (!GOOGLE_MAPS_API_KEY || GOOGLE_MAPS_API_KEY.trim() === '') {
    // Retorna null silenciosamente se não houver API key
    return null;
  }

  try {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${GOOGLE_MAPS_API_KEY}&language=pt-BR`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.results && data.results.length > 0) {
      const location = data.results[0].geometry.location;
      return {
        latitude: location.lat,
        longitude: location.lng,
      };
    }

    return null;
  } catch (error) {
    console.error('Erro ao geocodificar endereço:', error);
    return null;
  }
};

