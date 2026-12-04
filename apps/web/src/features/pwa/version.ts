declare const __SAT_VERSION__: string;

/** Build id of the running release (025 NFR-5, NFR-8): `SAT_VERSION` at build time, else the build minute (vite.config.ts). */
export const APP_VERSION: string = typeof __SAT_VERSION__ === 'string' ? __SAT_VERSION__ : 'dev';
