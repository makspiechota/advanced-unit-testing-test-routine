import { describe } from "@jest/globals";
import { UserRegistrationService } from "../src/UserRegistrationService";
import { UserRepositoryStub } from "../src/application/ports/user-repository/stub/user-repository.stub";
import { EmailSenderStub } from "../src/application/ports/email-sender/stub/email-sender.stub";
import {
  testUserRegistrationServiceRoutine,
  ValidationTestCase,
  TestParameter,
} from "../src/__tests__/user-registration-service.test-routine";

/**
 * UNIT TEST for UserRegistrationService using stubs
 *
 * This test orchestrates the execution of the test routine with stub implementations.
 * Since the stubs operate entirely in memory, this is a UNIT test - it does NOT cross
 * the memory boundary.
 */
describe("UserRegistrationService - UNIT (Stub Implementations)", () => {
  const validationCases: ValidationTestCase[] = [
    // Email validation
    {
      description: "email is missing @ symbol",
      userData: {
        email: "invalid-email",
        name: "Jan Kowalski",
        password: "password123",
      },
      expectedValid: false,
      expectedError: "Invalid email format",
    },
    {
      description: "email is missing domain",
      userData: {
        email: "test@",
        name: "Jan Kowalski",
        password: "password123",
      },
      expectedValid: false,
      expectedError: "Invalid email format",
    },
    {
      description: "email is empty",
      userData: { email: "", name: "Jan Kowalski", password: "password123" },
      expectedValid: false,
      expectedError: "Invalid email format",
    },
    {
      description: "email is missing username (domain only)",
      userData: {
        email: "@example.com",
        name: "Jan Kowalski",
        password: "password123",
      },
      expectedValid: false,
      expectedError: "Invalid email format",
    },

    // Password validation
    {
      description: "password is too short (less than 6 characters)",
      userData: {
        email: "test@example.com",
        name: "Jan Kowalski",
        password: "12345",
      },
      expectedValid: false,
      expectedError: "Password must be at least 6 characters",
    },
    {
      description: "password is exactly 6 characters (edge case)",
      userData: {
        email: "test@example.com",
        name: "Jan Kowalski",
        password: "123456",
      },
      expectedValid: true,
    },
    {
      description: "password is empty",
      userData: {
        email: "test@example.com",
        name: "Jan Kowalski",
        password: "",
      },
      expectedValid: false,
      expectedError: "Password must be at least 6 characters",
    },

    // Name validation
    {
      description: "name is empty",
      userData: {
        email: "test@example.com",
        name: "",
        password: "password123",
      },
      expectedValid: false,
      expectedError: "Name is required",
    },
    {
      description: "name contains only whitespace",
      userData: {
        email: "test@example.com",
        name: "   ",
        password: "password123",
      },
      expectedValid: false,
      expectedError: "Name is required",
    },

    // Happy path
    {
      description: "all data is valid",
      userData: {
        email: "jan.kowalski@example.com",
        name: "Jan Kowalski",
        password: "securePassword123",
      },
      expectedValid: true,
    },
  ];

  // Act: Execute the test routine with the factory that creates stub-based instances
  testUserRegistrationServiceRoutine(() => {
    const userRepository = new UserRepositoryStub();
    const emailSender = new EmailSenderStub();
    const service = new UserRegistrationService(userRepository, emailSender);

    return {
      service,
      userRepository,
      emailSender,
    };
  }, new TestParameter(validationCases));
});
