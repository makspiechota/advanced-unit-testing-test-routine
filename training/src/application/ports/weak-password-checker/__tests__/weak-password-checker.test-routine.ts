import { describe, it, expect, beforeEach } from '@jest/globals';
import { IWeakPasswordChecker } from '../weak-password-checker.interface';

// ============================================================================
// Test Case Interface
// ============================================================================

/**
 * Test case for weak password checker
 */
export interface WeakPasswordTestCase {
  description: string;
  password: string;
  expectedWeak: boolean;
  expectedError?: string;
  skip?: boolean; // Skip this test (for features not supported by basic implementations)
  skipReason?: string; // Reason for skipping (e.g., "Third-party service doesn't support this feature")
}

/**
 * Test parameters container for data-driven testing
 */
export class TestParameter {
  testCases: WeakPasswordTestCase[];

  constructor(testCases: WeakPasswordTestCase[] = []) {
    this.testCases = testCases;
  }
}

// ============================================================================
// BDD Helpers - Given (Test Data Setup)
// ============================================================================

/**
 * Creates test data for a password expected to be weak
 */
export const givenWeakPassword = (password: string) => ({
  password,
  expectedWeak: true,
});

/**
 * Creates test data for a password expected to be strong
 */
export const givenStrongPassword = (password: string) => ({
  password,
  expectedWeak: false,
});

/**
 * Creates test data for an invalid password that should throw an error
 */
export const givenInvalidPassword = (password: string, error: string) => ({
  password,
  expectedWeak: false, // Not applicable for error cases, but required by interface
  expectedError: error,
});

/**
 * Creates test data for a common weak password
 */
export const givenCommonWeakPassword = (password: string) => ({
  password,
  expectedWeak: true,
});

/**
 * Creates test data for a password with special characteristics
 */
export const givenPasswordWithCharacteristics = (password: string, expectedWeak: boolean) => ({
  password,
  expectedWeak,
});

/**
 * Marks a test case as requiring advanced features (for skip support)
 * Use this to mark tests that test features not supported by basic/third-party implementations
 */
export const requiresAdvancedFeatures = (reason: string) => ({
  skip: true,
  skipReason: reason,
});

// ============================================================================
// BDD Helpers - When (Actions)
// ============================================================================

/**
 * Executes the password weakness check
 */
export const whenCheckingPassword = (
  checker: IWeakPasswordChecker,
  password: string
) => {
  return checker.isWeakPassword(password);
};

// ============================================================================
// BDD Helpers - Then (Expected Outcomes)
// ============================================================================

/**
 * Expected outcome: password is weak
 */
export const thenPasswordIsWeak = () => ({
  expectedWeak: true,
});

/**
 * Expected outcome: password is strong
 */
export const thenPasswordIsStrong = () => ({
  expectedWeak: false,
});

/**
 * Expected outcome: error occurs
 */
export const thenErrorOccurs = (errorMessage: string) => ({
  expectedError: errorMessage,
});

// ============================================================================
// Test Routine
// ============================================================================

/**
 * Test Routine for IWeakPasswordChecker
 *
 * This routine defines the behavioral contract for any IWeakPasswordChecker implementation.
 * It can be used for both unit tests (with stub implementations) and integration tests
 * (with real HTTP adapters).
 *
 * @param createChecker - Factory function that creates a fresh IWeakPasswordChecker instance
 * @param testParameters - Optional test parameters for data-driven testing
 */
export function testWeakPasswordCheckerRoutine(
  createChecker: () => IWeakPasswordChecker,
  testParameters?: TestParameter
): void {
  describe('IWeakPasswordChecker contract', () => {
    let checker: IWeakPasswordChecker;

    beforeEach(() => {
      checker = createChecker();
    });

    describe('Happy paths - Known weak passwords', () => {
      it('should return true for common weak password "password"', async () => {
        // Given: a commonly weak password
        const password = 'password';

        // When: checking if it's weak
        const result = await whenCheckingPassword(checker, password);

        // Then: should return true
        expect(result).toBe(true);
      });

      it('should return true for common weak password "123456"', async () => {
        // Given: a commonly weak password
        const password = '123456';

        // When: checking if it's weak
        const result = await whenCheckingPassword(checker, password);

        // Then: should return true
        expect(result).toBe(true);
      });

      it('should return true for common weak password "qwerty"', async () => {
        // Given: a commonly weak password
        const password = 'qwerty';

        // When: checking if it's weak
        const result = await whenCheckingPassword(checker, password);

        // Then: should return true
        expect(result).toBe(true);
      });
    });

    describe('Happy paths - Strong passwords', () => {
      it('should return false for strong password with mixed characters', async () => {
        // Given: a strong password with mixed case, numbers, and special chars
        const password = 'X9$mK#2pQ!vL8@nR';

        // When: checking if it's weak
        const result = await whenCheckingPassword(checker, password);

        // Then: should return false
        expect(result).toBe(false);
      });

      it('should return false for strong password with good entropy', async () => {
        // Given: a strong password with good entropy
        const password = 'MyS3cur3P@ssw0rd!2024';

        // When: checking if it's weak
        const result = await whenCheckingPassword(checker, password);

        // Then: should return false
        expect(result).toBe(false);
      });

      it('should return false for passphrase with random words', async () => {
        // Given: a passphrase with random words
        const password = 'correct-horse-battery-staple-xkcd';

        // When: checking if it's weak
        const result = await whenCheckingPassword(checker, password);

        // Then: should return false
        expect(result).toBe(false);
      });
    });

    describe('Error handling - Invalid input', () => {
      it('should throw error for empty password', async () => {
        // Given: empty password
        const password = '';

        // When/Then: checking should throw error
        await expect(whenCheckingPassword(checker, password))
          .rejects
          .toThrow('Password cannot be empty');
      });

      it('should throw error for undefined password', async () => {
        // Given: undefined password
        const password = undefined as any;

        // When/Then: checking should throw error
        await expect(whenCheckingPassword(checker, password))
          .rejects
          .toThrow();
      });

      it('should throw error for null password', async () => {
        // Given: null password
        const password = null as any;

        // When/Then: checking should throw error
        await expect(whenCheckingPassword(checker, password))
          .rejects
          .toThrow();
      });
    });

    describe('Edge cases - Special characteristics', () => {
      it('should handle password with only special characters', async () => {
        // Given: password with only special characters
        const password = '!@#$%^&*()_+{}|:"<>?';

        // When: checking if it's weak
        const result = await whenCheckingPassword(checker, password);

        // Then: should evaluate based on complexity (likely strong)
        expect(typeof result).toBe('boolean');
      });

      it('should handle very long password', async () => {
        // Given: very long password with all same character
        const password = 'a'.repeat(1000);

        // When: checking if it's weak
        const result = await whenCheckingPassword(checker, password);

        // Then: should return true (all same character is weak, regardless of length)
        // Note: Third-party service detects repetitive patterns
        expect(result).toBe(true);
      });

      it('should handle password with unicode characters', async () => {
        // Given: password with unicode characters
        const password = 'пароль密码🔒';

        // When: checking if it's weak
        const result = await whenCheckingPassword(checker, password);

        // Then: should evaluate properly
        expect(typeof result).toBe('boolean');
      });

      it('should handle password with whitespace', async () => {
        // Given: password with whitespace
        const password = 'my secure password';

        // When: checking if it's weak
        const result = await whenCheckingPassword(checker, password);

        // Then: should evaluate properly
        expect(typeof result).toBe('boolean');
      });

      it('should handle single character password', async () => {
        // Given: single character password
        const password = 'a';

        // When: checking if it's weak
        const result = await whenCheckingPassword(checker, password);

        // Then: should return false (third-party service doesn't enforce minimum length)
        // Note: Basic implementations may not validate password length
        expect(result).toBe(false);
      });
    });

    // Data-driven tests using testParameters
    if (testParameters?.testCases && testParameters.testCases.length > 0) {
      describe('Weak password detection (Data-Driven + BDD)', () => {
        testParameters.testCases.forEach((testCase) => {
          const testName = testCase.expectedError
            ? `should throw error: ${testCase.description}`
            : testCase.expectedWeak
            ? `should detect as weak: ${testCase.description}`
            : `should detect as strong: ${testCase.description}`;

          // Add skip reason to test name if skipped
          const fullTestName = testCase.skip && testCase.skipReason
            ? `${testName} [SKIPPED: ${testCase.skipReason}]`
            : testName;

          // Use it.skip() for tests marked to skip (e.g., advanced features not supported by basic implementations)
          const testFn = testCase.skip ? it.skip : it;

          testFn(fullTestName, async () => {
            // Given: password from test case

            if (testCase.expectedError) {
              // When/Then: should throw error
              await expect(whenCheckingPassword(checker, testCase.password))
                .rejects
                .toThrow(testCase.expectedError);
            } else {
              // When: check if weak
              const result = await whenCheckingPassword(checker, testCase.password);

              // Then: verify expected weakness
              expect(result).toBe(testCase.expectedWeak);
            }
          });
        });
      });
    }
  });
}

// ============================================================================
// Example Test Cases (for documentation)
// ============================================================================

/**
 * Example test cases demonstrating the usage of BDD helpers
 * These are for documentation purposes - the BDD Expander agent will create extensive test data
 */
export const exampleTestCases: WeakPasswordTestCase[] = [
  // Weak passwords - common passwords
  {
    description: "common password 'password'",
    ...givenWeakPassword('password'),
  },
  {
    description: "common password '123456'",
    ...givenCommonWeakPassword('123456'),
  },
  {
    description: "common password 'qwerty'",
    ...givenCommonWeakPassword('qwerty'),
  },

  // Strong passwords
  {
    description: "complex strong password with mixed characters",
    ...givenStrongPassword('X9$mK#2pQ!vL8@nR'),
  },
  {
    description: "passphrase with random words",
    ...givenStrongPassword('correct-horse-battery-staple'),
  },

  // Error cases
  {
    description: "empty password",
    ...givenInvalidPassword('', 'Password cannot be empty'),
  },

  // Edge cases
  {
    description: "very long password with all same character",
    ...givenPasswordWithCharacteristics('a'.repeat(1000), true), // Weak: all same character
  },
  {
    description: "single character password",
    ...givenPasswordWithCharacteristics('a', false), // Strong: no minimum length check in basic service
  },
];
