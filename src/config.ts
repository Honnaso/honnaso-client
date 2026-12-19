export const serverUrl = import.meta.env.VITE_SERVER_URL?.trim() || undefined
export const mockMode = import.meta.env.VITE_USE_MOCK === 'true' || !serverUrl
