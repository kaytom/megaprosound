// Central API configuration, driven by Vite env vars (see .env.example).

export const API_MODE: 'mock' | 'live' =
  import.meta.env.VITE_API_MODE === 'live' ? 'live' : 'mock';

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export const MOCK_LATENCY_MS = Number(import.meta.env.VITE_MOCK_LATENCY_MS ?? 250) || 0;

export const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://www.megaprosound.com';
