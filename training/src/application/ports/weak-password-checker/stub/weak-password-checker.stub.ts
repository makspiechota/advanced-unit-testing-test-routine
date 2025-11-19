import { IWeakPasswordChecker } from '../weak-password-checker.interface';

/**
 * In-memory stub implementation of IWeakPasswordChecker for unit testing
 *
 * This implementation simulates weak password checking without making HTTP requests.
 * It's used for UNIT tests that test the behavioral contract without external dependencies.
 */
export class WeakPasswordCheckerStub implements IWeakPasswordChecker {
  private weakPasswords: Set<string>;

  constructor() {
    // Initialize with common weak passwords from breach databases
    this.weakPasswords = new Set([
      // Top 10 most common passwords
      'password',
      '123456',
      '12345678',
      'qwerty',
      'abc123',
      'monkey',
      '1234567',
      'letmein',
      'trustno1',
      'dragon',

      // Additional common passwords
      'baseball',
      'iloveyou',
      'master',
      'sunshine',
      'ashley',
      'bailey',
      'passw0rd',
      'shadow',
      '123123',
      '654321',
      'superman',
      'qazwsx',
      'michael',
      'football',
      'password1',
      'password123',
      'admin',
      'admin123',
      'root',
      'toor',
      'pass',
      'test',
      'guest',
      'user',
      'default',
      '000000',
      '111111',
      '123456789',
      'qwertyuiop',
      'asdfghjkl',
      'welcome',

      // Common names
      'jennifer',
      'michael',
      'jessica',

      // Common patterns
      'dragon123',
      'princess',
      'starwars',
    ]);
  }

  async isWeakPassword(password: string): Promise<boolean> {
    // 1. Input validation
    if (password === undefined || password === null) {
      throw new Error('Password cannot be undefined or null');
    }

    if (password === '') {
      throw new Error('Password cannot be empty');
    }

    // 2. Whitespace-only check
    if (password.trim() === '') {
      throw new Error('Password cannot contain only whitespace');
    }

    // 3. Check against common weak passwords (case-insensitive)
    // This matches the third-party service's COMMON_WEAK_PASSWORDS check
    const passwordLower = password.toLowerCase();
    if (this.weakPasswords.has(passwordLower)) {
      return true;
    }

    // 4. Check for all repeated characters (e.g., "aaaa", "1111")
    // This matches the third-party service's /^(.)\1+$/ check
    if (/^(.)\1+$/.test(password)) {
      return true;
    }

    // 5. Check if password contains only numbers
    // This matches the third-party service's /^[0-9]+$/ check
    if (/^[0-9]+$/.test(password)) {
      return true;
    }

    // Password passes all checks - it's strong
    // Note: The third-party service does NOT check for:
    // - Minimum/maximum length
    // - Sequential patterns (123456, abcdef)
    // - Keyboard patterns (qwerty, asdf)
    // - Date patterns (19901231)
    // - L33t speak variations (p@ssw0rd)
    // - Complexity requirements
    return false;
  }

  // Helper methods for test setup and inspection
  addWeakPassword(password: string): void {
    this.weakPasswords.add(password.toLowerCase());
  }

  clear(): void {
    this.weakPasswords.clear();
  }

  getWeakPasswordCount(): number {
    return this.weakPasswords.size;
  }
}
