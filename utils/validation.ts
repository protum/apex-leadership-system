import { z } from 'zod';

/**
 * Validates and sanitizes a string input
 * @param input - The input string to validate
 * @param maxLength - Maximum allowed length (default: 500)
 * @param fieldName - Name of the field for error messages
 * @returns Sanitized string
 * @throws Error if validation fails
 */
export const validateInput = (
  input: string,
  maxLength: number = 500,
  fieldName: string = 'Input'
): string => {
  if (!input?.trim()) {
    throw new Error(`${fieldName} is required and cannot be empty`);
  }

  const trimmed = input.trim();

  if (trimmed.length > maxLength) {
    throw new Error(`${fieldName} exceeds maximum length of ${maxLength} characters`);
  }

  // Basic sanitization - remove control characters except newlines and tabs
  // eslint-disable-next-line no-control-regex
  const sanitized = trimmed.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');

  return sanitized;
};

/**
 * Validates an array of strings
 * @param items - Array of strings to validate
 * @param maxLength - Maximum allowed length per item
 * @param minItems - Minimum number of items required
 * @param maxItems - Maximum number of items allowed
 * @param fieldName - Name of the field for error messages
 * @returns Sanitized array
 */
export const validateStringArray = (
  items: string[],
  maxLength: number = 200,
  minItems: number = 1,
  maxItems: number = 20,
  fieldName: string = 'Items'
): string[] => {
  if (!Array.isArray(items)) {
    throw new Error(`${fieldName} must be an array`);
  }

  if (items.length < minItems) {
    throw new Error(`${fieldName} must have at least ${minItems} item(s)`);
  }

  if (items.length > maxItems) {
    throw new Error(`${fieldName} cannot have more than ${maxItems} items`);
  }

  return items.map((item, index) => validateInput(item, maxLength, `${fieldName}[${index}]`));
};

/**
 * Validates a number input
 * @param value - The number to validate
 * @param min - Minimum allowed value
 * @param max - Maximum allowed value
 * @param fieldName - Name of the field for error messages
 * @returns Validated number
 */
export const validateNumber = (
  value: number,
  min: number = 0,
  max: number = Number.MAX_SAFE_INTEGER,
  fieldName: string = 'Value'
): number => {
  if (typeof value !== 'number' || isNaN(value)) {
    throw new Error(`${fieldName} must be a valid number`);
  }

  if (value < min) {
    throw new Error(`${fieldName} must be at least ${min}`);
  }

  if (value > max) {
    throw new Error(`${fieldName} cannot exceed ${max}`);
  }

  return value;
};

// Zod schemas for API response validation

export const ScorecardReviewSchema = z.object({
  missionFeedback: z.string(),
  outcomesFeedback: z.string(),
  competenciesFeedback: z.string(),
});

export const ComprehensiveFinancialAnalysisSchema = z.object({
  profitabilityAnalysis: z.string(),
  laborEfficiencyAnalysis: z.string(),
  cashFlowAnalysis: z.string(),
  overallSummary: z.string(),
  recommendations: z.array(z.string()),
});

export const FinancialHealthReviewSchema = z.object({
  laborEfficiencyFeedback: z.string(),
  profitabilityFeedback: z.string(),
  cashFlowFeedback: z.string(),
});

export const SuggestedKPISchema = z.object({
  name: z.string(),
  targetValue: z.number(),
  unit: z.string(),
  rationale: z.string(),
});

export const SuggestedKPIsArraySchema = z.array(SuggestedKPISchema);

export const StringArraySchema = z.array(z.string());

/**
 * Safely parses JSON with schema validation
 * @param jsonStr - JSON string to parse
 * @param schema - Zod schema to validate against
 * @returns Parsed and validated object
 */
export const parseAndValidate = <T>(jsonStr: string, schema: z.ZodSchema<T>): T => {
  try {
    const parsed = JSON.parse(jsonStr);
    return schema.parse(parsed);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const zodError = error as z.ZodError;
      console.error('Validation error:', zodError.issues);
      throw new Error(`Invalid response format: ${zodError.issues[0]?.message || 'Unknown error'}`);
    }
    throw new Error('Failed to parse response');
  }
};
