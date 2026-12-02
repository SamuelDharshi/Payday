import { existsSync } from "node:fs";

export function loadDotEnv(): void {
  if (existsSync(".env")) process.loadEnvFile(".env");
}
