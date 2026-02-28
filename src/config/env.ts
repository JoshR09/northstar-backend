import dotenv from "dotenv";
dotenv.config();

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required env var: ${name}`);
  return value;
}

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? "development",
  PORT: Number(process.env.PORT ?? 3000),
  LOG_LEVEL: process.env.LOG_LEVEL ?? "info",

  // Core services
  DATABASE_URL: process.env.DATABASE_URL ?? "",
  AI_PROVIDER: process.env.AI_PROVIDER ?? "openrouter",
  AI_API_KEY: process.env.AI_API_KEY ?? "",
  AI_MODEL: process.env.AI_MODEL ?? "",

  // OpenRouter
  OPENROUTER_BASE_URL:
    process.env.OPENROUTER_BASE_URL ??
    "https://openrouter.ai/api/v1/chat/completions",
  OPENROUTER_API_KEY:
    process.env.OPENROUTER_API_KEY ?? process.env.AI_API_KEY ?? "",
  OPENROUTER_MODEL:
    process.env.OPENROUTER_MODEL ?? process.env.AI_MODEL ?? "openrouter/free",
  OPENROUTER_SITE_URL: process.env.OPENROUTER_SITE_URL ?? "",
  OPENROUTER_APP_NAME: process.env.OPENROUTER_APP_NAME ?? "Northstar Backend",
};

// Example: later when you *must* have AI configured:
// env.AI_API_KEY = required("AI_API_KEY");
