/**
 * Validates required environment variables at application startup
 * Throws an error if any required variables are missing
 */
export const validateEnv = (): void => {
  const requiredVars = ['API_KEY'];
  const missing: string[] = [];

  for (const varName of requiredVars) {
    if (!process.env[varName]) {
      missing.push(varName);
    }
  }

  if (missing.length > 0) {
    const errorMessage = `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚠️  MISSING REQUIRED ENVIRONMENT VARIABLES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

The following environment variables are required but not set:
${missing.map((v) => `  • ${v}`).join('\n')}

To fix this:
1. Create a .env.local file in the project root
2. Add the following: GEMINI_API_KEY=your_api_key_here
3. Get your API key from: https://aistudio.google.com/app/apikey
4. Restart the development server

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `.trim();

    console.error(errorMessage);
    throw new Error('Missing required environment variables. See error message above.');
  }
};

/**
 * Gets an environment variable or throws if not found
 * @param key - The environment variable key
 * @returns The environment variable value
 */
export const getEnvVar = (key: string): string => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Environment variable ${key} is not set`);
  }
  return value;
};

/**
 * Gets an environment variable or returns a default value
 * @param key - The environment variable key
 * @param defaultValue - The default value to return if not found
 * @returns The environment variable value or default
 */
export const getEnvVarWithDefault = (key: string, defaultValue: string): string => {
  return process.env[key] || defaultValue;
};
