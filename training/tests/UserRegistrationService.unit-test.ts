import { describe } from "@jest/globals";
import { UserRegistrationService } from "../src/UserRegistrationService";
import { UserRepositoryStub } from "../src/application/ports/user-repository/stub/user-repository.stub";
import { EmailSenderStub } from "../src/application/ports/email-sender/stub/email-sender.stub";
import {
  testUserRegistrationServiceRoutine,
  ValidationTestCase,
  TestParameter,
  // BDD helper functions
  givenUserDataWithEmail,
  givenUserDataWithPassword,
  givenUserDataWithName,
  givenValidUserData,
  thenEmailFormatInvalid,
  thenPasswordTooShort,
  thenNameRequired,
  thenValidationSucceeds,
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
      ...givenUserDataWithEmail("invalid-email"),
      ...thenEmailFormatInvalid(),
    },
    {
      description: "email is missing domain",
      ...givenUserDataWithEmail("test@"),
      ...thenEmailFormatInvalid(),
    },
    {
      description: "email is empty",
      ...givenUserDataWithEmail(""),
      ...thenEmailFormatInvalid(),
    },
    {
      description: "email is missing username (domain only)",
      ...givenUserDataWithEmail("@example.com"),
      ...thenEmailFormatInvalid(),
    },

    // Password validation
    {
      description: "password is too short (less than 6 characters)",
      ...givenUserDataWithPassword("12345"),
      ...thenPasswordTooShort(),
    },
    {
      description: "password is exactly 6 characters (edge case)",
      ...givenUserDataWithPassword("123456"),
      ...thenValidationSucceeds(),
    },
    {
      description: "password is empty",
      ...givenUserDataWithPassword(""),
      ...thenPasswordTooShort(),
    },

    // Name validation
    {
      description: "name is empty",
      ...givenUserDataWithName(""),
      ...thenNameRequired(),
    },
    {
      description: "name contains only whitespace",
      ...givenUserDataWithName("   "),
      ...thenNameRequired(),
    },

    // Happy path
    {
      description: "all data is valid",
      ...givenValidUserData(),
      ...thenValidationSucceeds(),
    },
  ];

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
