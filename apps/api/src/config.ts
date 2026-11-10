/** Konfigurasi aplikasi dari env. */
export interface AppConfig {
  jwtSecret: string;
}

export function appConfig(): AppConfig {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error("JWT_SECRET belum diatur di .env");
  }
  return { jwtSecret };
}
