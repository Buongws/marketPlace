const VARIABLE_NAME = 'NEXT_PUBLIC_API_BASE_URL';

export function validateApiBaseUrl(value: string | undefined): string {
  if (!value) {
    throw new Error(
      `${VARIABLE_NAME}: expected an absolute HTTP(S) URL ending in /api/v1`,
    );
  }

  try {
    const url = new URL(value);
    const isHttp =
      url.protocol === 'http:' || url.protocol === 'https:';
    const hasExpectedPath =
      url.pathname === '/api/v1' &&
      url.search === '' &&
      url.hash === '';

    if (!isHttp || !hasExpectedPath) throw new Error('invalid API URL');
  } catch {
    throw new Error(
      `${VARIABLE_NAME}: expected an absolute HTTP(S) URL ending in /api/v1`,
    );
  }

  return value;
}

export function getApiBaseUrl(): string {
  return validateApiBaseUrl(process.env.NEXT_PUBLIC_API_BASE_URL);
}
