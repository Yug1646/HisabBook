function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} missing in .env — server cannot start`);
  }
  return value;
}

export const PORT = Number(process.env.PORT ?? 5000);
export const JWT_SECRET = requireEnv("JWT_SECRET");
