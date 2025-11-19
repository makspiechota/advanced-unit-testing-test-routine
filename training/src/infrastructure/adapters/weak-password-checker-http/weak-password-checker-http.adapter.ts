import { IWeakPasswordChecker } from '../../../application/ports/weak-password-checker/weak-password-checker.interface';

interface PasswordCheckResponse {
  isWeak: boolean;
  reason?: string;
  error?: string;
}

/**
 * HTTP adapter implementation of IWeakPasswordChecker
 *
 * This adapter connects to an external weak password API service to check
 * if passwords are commonly used weak passwords or match simple patterns.
 *
 * This adapter crosses the memory boundary (HTTP) - tests using this are INTEGRATION tests.
 */
export class WeakPasswordCheckerHttpAdapter implements IWeakPasswordChecker {
  constructor(
    private baseUrl: string,
    private timeout: number = 5000
  ) {}

  async isWeakPassword(password: string): Promise<boolean> {
    // 1. Validate input
    if (password === undefined || password === null) {
      throw new Error('Password cannot be undefined or null');
    }

    if (password === '') {
      throw new Error('Password cannot be empty');
    }

    if (password.trim() === '') {
      throw new Error('Password cannot contain only whitespace');
    }

    // 2. Make HTTP request to weak password API
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const response = await fetch(`${this.baseUrl}/check`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // 3. Handle HTTP errors
      if (!response.ok) {
        if (response.status === 400) {
          // Bad request - parse error message
          const errorData = await response.json() as PasswordCheckResponse;
          throw new Error(errorData.error || 'Invalid request');
        }
        throw new Error(`HTTP error: ${response.status} ${response.statusText}`);
      }

      // 4. Parse response
      const data = await response.json() as PasswordCheckResponse;

      // 5. Handle application-level errors
      if (data.error) {
        throw new Error(data.error);
      }

      // 6. Return result
      return data.isWeak;
    } catch (error) {
      // Handle network errors and timeouts
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error(`Request timeout after ${this.timeout}ms`);
        }
        // Re-throw validation errors and HTTP errors as-is
        throw error;
      }
      throw new Error('Unknown error occurred while checking password');
    }
  }

  // Optional: Cleanup method if needed
  async close(): Promise<void> {
    // For fetch-based implementation, no cleanup needed
  }
}
