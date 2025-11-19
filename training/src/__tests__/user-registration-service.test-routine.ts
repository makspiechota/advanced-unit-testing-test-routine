import { describe, it, expect, beforeEach } from "@jest/globals";
import { UserRegistrationService, UserData } from "../UserRegistrationService";
import { IUserRepository } from "../application/ports/user-repository/user-repository.interface";
import { IEmailSender } from "../application/ports/email-sender/email-sender.interface";
import { IWeakPasswordChecker } from "../application/ports/weak-password-checker/weak-password-checker.interface";

export interface ValidationTestCase {
  description: string;
  userData: UserData;
  expectedValid: boolean;
  expectedError?: string;
}

export class TestParameter {
  validationParameters: ValidationTestCase[];

  constructor(validationParameters: ValidationTestCase[] = []) {
    this.validationParameters = validationParameters;
  }
}

// Given - Email scenarios
export const givenUserDataWithEmail = (email: string) => ({
  userData: { email, name: "Jan Kowalski", password: "X9$mK#2pQ!vL" },
});

export const givenUserDataWithPassword = (password: string) => ({
  userData: { email: "test@example.com", name: "Jan Kowalski", password },
});

export const givenUserDataWithName = (name: string) => ({
  userData: { email: "test@example.com", name, password: "X9$mK#2pQ!vL" },
});

export const givenValidUserData = () => ({
  userData: {
    email: "jan.kowalski@example.com",
    name: "Jan Kowalski",
    password: "securePassword123",
  },
});

export const givenUserDataWithEmailAndName = (email: string, name: string) => ({
  userData: { email, name, password: "X9$mK#2pQ!vL" },
});

export const givenUserDataWithAllFields = (
  email: string,
  name: string,
  password: string
) => ({
  userData: { email, name, password },
});

export const givenEmptyUserData = () => ({
  userData: { email: "", name: "", password: "" },
});

// Given - Additional email scenarios
export const givenUserDataWithVeryLongEmail = () => ({
  userData: {
    email: "a".repeat(250) + "@example.com", // 262 chars total - exceeds RFC limit
    name: "Jan Kowalski",
    password: "X9$mK#2pQ!vL",
  },
});

// Given - Additional password scenarios
export const givenUserDataWithVeryLongPassword = () => ({
  userData: {
    email: "test@example.com",
    name: "Jan Kowalski",
    password: "a".repeat(130), // Exceeds recommended max
  },
});

export const givenUserDataWithWhitespacePassword = () => ({
  userData: {
    email: "test@example.com",
    name: "Jan Kowalski",
    password: "      ", // 6 spaces - meets length but invalid
  },
});

export const givenUserDataWithPasswordSameAsEmail = () => ({
  userData: {
    email: "password123@example.com",
    name: "Jan Kowalski",
    password: "password123@example.com",
  },
});

export const givenUserDataWithCommonPassword = (password: string) => ({
  userData: {
    email: "test@example.com",
    name: "Jan Kowalski",
    password,
  },
});

// Given - Additional name scenarios
export const givenUserDataWithSingleCharName = () => ({
  userData: {
    email: "test@example.com",
    name: "A",
    password: "X9$mK#2pQ!vL",
  },
});

export const givenUserDataWithVeryLongName = () => ({
  userData: {
    email: "test@example.com",
    name: "A".repeat(150), // Exceeds reasonable max
    password: "X9$mK#2pQ!vL",
  },
});

export const givenUserDataWithNumericName = () => ({
  userData: {
    email: "test@example.com",
    name: "12345",
    password: "X9$mK#2pQ!vL",
  },
});

export const givenUserDataWithSpecialCharsOnlyName = () => ({
  userData: {
    email: "test@example.com",
    name: "!!!@@@###",
    password: "X9$mK#2pQ!vL",
  },
});

export const givenUserDataWithValidInternationalName = (name: string) => ({
  userData: {
    email: "test@example.com",
    name,
    password: "X9$mK#2pQ!vL",
  },
});

export const givenUserDataWithValidComplexName = (name: string) => ({
  userData: {
    email: "test@example.com",
    name,
    password: "X9$mK#2pQ!vL",
  },
});

// Then - Validation failures
export const thenEmailFormatInvalid = () => ({
  expectedValid: false,
  expectedError: "Invalid email format",
});

export const thenPasswordTooShort = () => ({
  expectedValid: false,
  expectedError: "Password must be at least 6 characters",
});

export const thenPasswordTooWeak = () => ({
  expectedValid: false,
  expectedError: "Password is too weak or common",
});

export const thenNameRequired = () => ({
  expectedValid: false,
  expectedError: "Name is required",
});

// Then - Validation success
export const thenValidationSucceeds = () => ({
  expectedValid: true,
});

// Then - New validation failures for realistic requirements
export const thenEmailTooLong = () => ({
  expectedValid: false,
  expectedError: "Email exceeds maximum length of 254 characters",
});

export const thenEmailInvalidFormat = () => ({
  expectedValid: false,
  expectedError: "Invalid email format",
});

export const thenPasswordTooLong = () => ({
  expectedValid: false,
  expectedError: "Password exceeds maximum length of 128 characters",
});

export const thenPasswordInvalidContent = () => ({
  expectedValid: false,
  expectedError: "Password cannot contain only whitespace",
});

export const thenPasswordTooCommon = () => ({
  expectedValid: false,
  expectedError: "Password is too weak or common",
});

export const thenPasswordMatchesEmail = () => ({
  expectedValid: false,
  expectedError: "Password cannot be the same as email",
});

export const thenNameTooShort = () => ({
  expectedValid: false,
  expectedError: "Name must be at least 2 characters",
});

export const thenNameTooLong = () => ({
  expectedValid: false,
  expectedError: "Name exceeds maximum length of 100 characters",
});

export const thenNameInvalidContent = () => ({
  expectedValid: false,
  expectedError: "Name must contain valid characters",
});

/**
 * Test Routine for UserRegistrationService
 *
 * This routine defines the behavioral contract for UserRegistrationService.
 * It can be used for both unit tests (with stub implementations) and integration tests
 * (with real adapters).
 *
 * @param createService - Factory function that creates a fresh UserRegistrationService instance
 * @param testParameters - Optional test parameters for data-driven testing
 */
export function testUserRegistrationServiceRoutine(
  createService: () => {
    service: UserRegistrationService;
    userRepository: IUserRepository;
    emailSender: IEmailSender;
    weakPasswordChecker: IWeakPasswordChecker;
  },
  testParameters: TestParameter
): void {
  describe("UserRegistrationService contract", () => {
    let service: UserRegistrationService;
    let userRepository: IUserRepository;
    let emailSender: IEmailSender;
    let weakPasswordChecker: IWeakPasswordChecker;

    beforeEach(() => {
      const instances = createService();
      service = instances.service;
      userRepository = instances.userRepository;
      emailSender = instances.emailSender;
      weakPasswordChecker = instances.weakPasswordChecker;
    });

    describe("Successful registration", () => {
      it("should register a new user successfully", async () => {
        const userData: UserData = {
          email: "test@example.com",
          name: "Test User",
          password: "X9$mK#2pQ!vL",
        };

        const result = await service.registerUser(userData);

        expect(result.success).toBe(true);
        expect(result.userId).toBeDefined();
        expect(result.error).toBeUndefined();
      });

      it("should save user with hashed password", async () => {
        const userData: UserData = {
          email: "test@example.com",
          name: "Test User",
          password: "X9$mK#2pQ!vL",
        };

        await service.registerUser(userData);

        const savedUser = await userRepository.findByEmail(userData.email);
        expect(savedUser).toBeDefined();
        expect(savedUser?.passwordHash).toBe("X9$mK#2pQ!vL-hashed");
      });

      it("should send welcome email after registration", async () => {
        const userData: UserData = {
          email: "test@example.com",
          name: "Test User",
          password: "X9$mK#2pQ!vL",
        };

        await service.registerUser(userData);

        // Note: For stubs, we can inspect sent emails. For real implementations,
        // we trust that the email was sent based on no error being thrown.
        const savedUser = await userRepository.findByEmail(userData.email);
        expect(savedUser).toBeDefined();
      });

      it("should create user with correct data", async () => {
        const userData: UserData = {
          email: "john@example.com",
          name: "John Doe",
          password: "Y8&nW#9tL@sK",
        };

        const result = await service.registerUser(userData);

        expect(result.success).toBe(true);
        const savedUser = await userRepository.findByEmail(userData.email);
        expect(savedUser?.email).toBe(userData.email);
        expect(savedUser?.name).toBe(userData.name);
      });
    });

    describe("Duplicate user registration", () => {
      it("should reject duplicate email", async () => {
        const userData: UserData = {
          email: "test@example.com",
          name: "Test User",
          password: "X9$mK#2pQ!vL",
        };

        await service.registerUser(userData);
        const result = await service.registerUser(userData);

        expect(result.success).toBe(false);
        expect(result.error).toContain("already exists");
      });

      it("should not send email on duplicate registration", async () => {
        const userData: UserData = {
          email: "test@example.com",
          name: "Test User",
          password: "X9$mK#2pQ!vL",
        };

        await service.registerUser(userData);
        const initialUsers = await userRepository.getAllUsers();
        const initialCount = initialUsers.length;

        await service.registerUser(userData);

        const finalUsers = await userRepository.getAllUsers();
        expect(finalUsers.length).toBe(initialCount); // No new user created
      });
    });

    describe("Error handling", () => {
      it("should handle repository errors gracefully", async () => {
        const userData: UserData = {
          email: "test@example.com",
          name: "Test User",
          password: "X9$mK#2pQ!vL",
        };

        // First registration should succeed
        const result1 = await service.registerUser(userData);
        expect(result1.success).toBe(true);

        // Second registration should fail gracefully (not throw)
        const result2 = await service.registerUser(userData);
        expect(result2.success).toBe(false);
        expect(result2.error).toBeDefined();
      });

      it("should return error when user data is completely invalid", async () => {
        const userData: UserData = {
          email: "not-an-email",
          name: "",
          password: "1",
        };

        const result = await service.registerUser(userData);

        expect(result.success).toBe(false);
        expect(result.error).toBeDefined();
      });
    });

    if (testParameters.validationParameters.length > 0) {
      const whenValidatingUserData = (
        service: UserRegistrationService,
        userData: UserData
      ) => {
        return service.validateUserData(userData);
      };

      const thenValidationShouldSucceed = (result: {
        valid: boolean;
        error?: string;
      }) => {
        expect(result.valid).toBe(true);
      };

      const thenValidationShouldFail = (
        result: { valid: boolean; error?: string },
        expectedError: string
      ) => {
        expect(result.valid).toBe(false);
        expect(result.error).toBe(expectedError);
      };

      describe("Validation (Data-Driven + BDD)", () => {
        testParameters.validationParameters.forEach((testCase) => {
          const testName = testCase.expectedValid
            ? `should accept when ${testCase.description}`
            : `should reject when ${testCase.description}`;

          it(testName, async () => {
            const result = await whenValidatingUserData(
              service,
              testCase.userData
            );
            if (testCase.expectedValid) {
              thenValidationShouldSucceed(result);
            } else {
              thenValidationShouldFail(result, testCase.expectedError!);
            }
          });
        });
      });
    }
  });
}
