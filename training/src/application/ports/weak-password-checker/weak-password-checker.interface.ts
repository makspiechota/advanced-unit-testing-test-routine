/**
 * Port interface for weak password checking
 *
 * This interface defines the contract for checking if a password is weak
 * (in a list of commonly used passwords or matches simple patterns).
 * Implementations can be:
 * - Stub: In-memory implementation for unit tests
 * - Adapter: Real implementation connecting to an external weak password API
 */
export interface IWeakPasswordChecker {
  /**
   * Checks if a given password is considered weak
   * @param password - The password to check
   * @returns Promise<boolean> - true if password is weak, false if strong
   * @throws Error if password is empty/undefined or if service is unavailable
   */
  isWeakPassword(password: string): Promise<boolean>;
}
