import Joi, { type ValidationErrorItem } from 'joi';

const SECRET_NAMES = /PASSWORD|SECRET|TOKEN|CREDENTIAL|KEY/i;
const PINO_LEVELS = [
  'fatal',
  'error',
  'warn',
  'info',
  'debug',
  'trace',
  'silent',
] as const;

export type NodeEnvironment = 'development' | 'production';
export type LogLevel = (typeof PINO_LEVELS)[number];

export interface EnvironmentVariables {
  NODE_ENV: NodeEnvironment;
  API_PORT: number;
  CORS_ORIGINS: string;
  DATABASE_HOST: string;
  DATABASE_PORT: number;
  DATABASE_NAME: string;
  DATABASE_USER: string;
  DATABASE_PASSWORD: string;
  DATABASE_SSL: boolean;
  POSTGRES_HOST_PORT: number;
  LOG_LEVEL: LogLevel;
  RATE_LIMIT_TTL_MS: number;
  RATE_LIMIT_LIMIT: number;
}

const absoluteOrigin = Joi.string()
  .custom((value: string, helpers) => {
    const origins = value.split(',').map((origin) => origin.trim());

    if (
      origins.some((origin) => {
        try {
          const parsed = new URL(origin);
          return (
            (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') ||
            parsed.origin !== origin
          );
        } catch {
          return true;
        }
      })
    ) {
      return helpers.error('string.absoluteOrigins');
    }

    return value;
  })
  .messages({
    'string.absoluteOrigins':
      '{{#label}} must be a comma-separated list of absolute HTTP(S) origins',
  });

export const environmentSchema = Joi.object<EnvironmentVariables>({
  NODE_ENV: Joi.string()
    .valid('development', 'production')
    .required(),
  API_PORT: Joi.number().integer().min(1).max(65_535).required(),
  CORS_ORIGINS: absoluteOrigin.required(),
  DATABASE_HOST: Joi.string().trim().min(1).required(),
  DATABASE_PORT: Joi.number().integer().min(1).max(65_535).required(),
  DATABASE_NAME: Joi.string().pattern(/^[A-Za-z_][A-Za-z0-9_]*$/).required(),
  DATABASE_USER: Joi.string().trim().min(1).required(),
  DATABASE_PASSWORD: Joi.string().min(1).required(),
  DATABASE_SSL: Joi.boolean().truthy('true').falsy('false').required(),
  POSTGRES_HOST_PORT: Joi.number()
    .integer()
    .min(1)
    .max(65_535)
    .default(5432),
  LOG_LEVEL: Joi.string()
    .valid(...PINO_LEVELS)
    .default('info'),
  RATE_LIMIT_TTL_MS: Joi.number().integer().positive().default(60_000),
  RATE_LIMIT_LIMIT: Joi.number().integer().positive().default(100),
});

function expectedShape(detail: ValidationErrorItem): string {
  const rules: Record<string, string> = {
    'any.only': 'one of the documented values',
    'any.required': 'a required value',
    'boolean.base': 'true or false',
    'number.base': 'a whole number',
    'number.integer': 'a whole number',
    'number.max': 'a value within the documented maximum',
    'number.min': 'a positive TCP port or documented minimum',
    'number.positive': 'a positive whole number',
    'string.absoluteOrigins':
      'a comma-separated list of absolute HTTP(S) origins',
    'string.empty': 'a non-empty value',
    'string.pattern.base': 'the documented identifier format',
  };

  return rules[detail.type] ?? 'the documented value shape';
}

function formatValidationError(
  details: readonly ValidationErrorItem[],
): string {
  const messages = details.map((detail) => {
    const field = detail.path.join('.') || 'configuration';
    const suffix = SECRET_NAMES.test(field)
      ? 'a non-empty secret'
      : expectedShape(detail);
    return `${field}: expected ${suffix}`;
  });

  return `Invalid environment configuration:\n- ${messages.join('\n- ')}`;
}

export function validateEnvironment(
  input: Record<string, unknown>,
): EnvironmentVariables {
  const result = environmentSchema.validate(input, {
    abortEarly: false,
    allowUnknown: true,
    convert: true,
    stripUnknown: { objects: true },
  });

  if (result.error) {
    throw new Error(formatValidationError(result.error.details));
  }

  return result.value;
}
