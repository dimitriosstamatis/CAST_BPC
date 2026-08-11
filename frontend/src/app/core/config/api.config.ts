const runtimeEnv = (globalThis as any).__env ?? {};

export const API_CONFIG = {
    BASE_URL: runtimeEnv.API_BASE_URL ?? 'http://localhost:3000/cast',
    EXCHANGE_BASE: runtimeEnv.EXCHANGE_BASE_URL ?? 'http://localhost:3000/api/exchange',
    DOCGEN_BASE: runtimeEnv.DOCGEN_BASE_URL ?? 'http://localhost:3000/api/docgen',
    ENDPOINTS: {
        // Auth endpoints
        AUTH: '/auth',
        LOGIN: '/auth/login',
        REGISTER: '/auth/register',
        LOGOUT: '/auth/logout',

        // Project endpoints
        PROJECTS: '/projects',

        // Loss endpoints
        LOSSES: '/losses',

        // Hazard endpoints
        HAZARDS: '/hazards',

        // System endpoints
        SYSTEMS: '/systems',

        // Control structure endpoints
        CONTROL_STRUCTURE: '/control-structure'
    }
} as const;

export type ApiConfig = typeof API_CONFIG;
