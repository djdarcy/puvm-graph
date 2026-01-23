/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_USE_PRIVATE_DATA: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
