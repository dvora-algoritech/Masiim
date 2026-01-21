/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_GMACH_AUTH_URL: string;
    readonly VITE_GMACH_API_URL: string;
  }
  
  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }