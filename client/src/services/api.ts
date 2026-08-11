import type {
  CompleteDiagnosisResponse,
  FarmerObservations,
  HistoryListResponse,
  LocationData,
  WeatherData,
} from '../types';

const API_BASE = import.meta.env.VITE_API_URL ?? '/api';

// ============================================================
// API Error class
// ============================================================

export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
    public readonly code?: string
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

// ============================================================
// Generic fetch helper
// ============================================================

async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  signal?: AbortSignal
): Promise<T> {
  const url = `${API_BASE}${path}`;

  const response = await fetch(url, {
    ...options,
    signal,
    headers: {
      ...options.headers,
    },
  });

  if (!response.ok) {
    let errorMessage = 'Something went wrong. Please try again.';
    let errorCode: string | undefined;

    try {
      const errorData = await response.json();
      errorMessage = errorData.message ?? errorMessage;
      errorCode = errorData.code ?? errorData.error;
    } catch {
      // Ignore JSON parse errors from error responses
    }

    throw new ApiClientError(errorMessage, response.status, errorCode);
  }

  return response.json() as Promise<T>;
}

// ============================================================
// Diagnosis API
// ============================================================

export interface DiagnosisSubmitParams {
  crop: string;
  imageFile: File | null;
  location: LocationData | null;
  observations: FarmerObservations;
}

export async function submitDiagnosis(
  params: DiagnosisSubmitParams,
  signal?: AbortSignal
): Promise<CompleteDiagnosisResponse> {
  const formData = new FormData();

  formData.append('crop', params.crop);

  if (params.imageFile) {
    formData.append('image', params.imageFile);
  }

  if (params.location) {
    formData.append('location', JSON.stringify(params.location));
  }

  if (Object.keys(params.observations).length > 0) {
    formData.append('observations', JSON.stringify(params.observations));
  }

  const url = `${API_BASE}/diagnosis`;

  const response = await fetch(url, {
    method: 'POST',
    body: formData,
    signal,
    // Do NOT set Content-Type — browser sets it with boundary for multipart
  });

  if (!response.ok) {
    let errorMessage = "We couldn't analyze the crop right now. Please try again.";
    try {
      const errorData = await response.json();
      errorMessage = errorData.message ?? errorMessage;
    } catch {}
    throw new ApiClientError(errorMessage, response.status);
  }

  return response.json() as Promise<CompleteDiagnosisResponse>;
}

// ============================================================
// Weather API
// ============================================================

export async function fetchWeather(params: {
  latitude?: number;
  longitude?: number;
  city?: string;
}): Promise<WeatherData> {
  const searchParams = new URLSearchParams();

  if (params.latitude !== undefined && params.longitude !== undefined) {
    searchParams.set('lat', params.latitude.toString());
    searchParams.set('lon', params.longitude.toString());
  } else if (params.city) {
    searchParams.set('city', params.city);
  }

  return apiFetch<WeatherData>(`/weather?${searchParams.toString()}`);
}

// ============================================================
// History API
// ============================================================

export async function fetchHistory(params: {
  page?: number;
  pageSize?: number;
}): Promise<HistoryListResponse> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set('page', params.page.toString());
  if (params.pageSize) searchParams.set('pageSize', params.pageSize.toString());

  return apiFetch<HistoryListResponse>(`/history?${searchParams.toString()}`);
}

// ============================================================
// Geolocation helper
// ============================================================

export function getCurrentPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      resolve,
      (error) => {
        switch (error.code) {
          case error.PERMISSION_DENIED:
            reject(new Error('Location access was denied. You can enter your location manually.'));
            break;
          case error.POSITION_UNAVAILABLE:
            reject(new Error('Location information is unavailable. Please enter manually.'));
            break;
          case error.TIMEOUT:
            reject(new Error('Location request timed out. Please enter your location manually.'));
            break;
          default:
            reject(new Error('Unable to get location. Please enter manually.'));
        }
      },
      { timeout: 10000, enableHighAccuracy: false }
    );
  });
}
