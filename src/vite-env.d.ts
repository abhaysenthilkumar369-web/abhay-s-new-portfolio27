/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CONTACT_CONFIG_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
