export declare global {
  namespace NodeJS {
    interface ProcessEnv {
      NEXT_PUBLIC_API_URL_BASE: string;
      DEV_MODE: boolean;
    }
  }
}
