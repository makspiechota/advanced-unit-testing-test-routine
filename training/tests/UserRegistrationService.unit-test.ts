import { describe } from "@jest/globals";
import { UserRegistrationService } from "../src/UserRegistrationService";
import { UserRepositoryStub } from "../src/application/ports/user-repository/stub/user-repository.stub";
import { EmailSenderStub } from "../src/application/ports/email-sender/stub/email-sender.stub";
import { WeakPasswordCheckerStub } from "../src/application/ports/weak-password-checker/stub/weak-password-checker.stub";
import {
  testUserRegistrationServiceRoutine,
  ValidationTestCase,
  TestParameter,
  // BDD helper functions - Given
  givenUserDataWithEmail,
  givenUserDataWithPassword,
  givenUserDataWithName,
  givenValidUserData,
  givenUserDataWithEmailAndName,
  givenUserDataWithAllFields,
  givenEmptyUserData,
  givenUserDataWithVeryLongEmail,
  givenUserDataWithVeryLongPassword,
  givenUserDataWithWhitespacePassword,
  givenUserDataWithPasswordSameAsEmail,
  givenUserDataWithCommonPassword,
  givenUserDataWithSingleCharName,
  givenUserDataWithVeryLongName,
  givenUserDataWithNumericName,
  givenUserDataWithSpecialCharsOnlyName,
  givenUserDataWithValidInternationalName,
  givenUserDataWithValidComplexName,
  // BDD helper functions - Then
  thenEmailFormatInvalid,
  thenEmailTooLong,
  thenEmailInvalidFormat,
  thenPasswordTooShort,
  thenPasswordTooWeak,
  thenPasswordTooLong,
  thenPasswordInvalidContent,
  thenPasswordTooCommon,
  thenPasswordMatchesEmail,
  thenNameRequired,
  thenNameTooShort,
  thenNameTooLong,
  thenNameInvalidContent,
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
      description: "password is exactly 6 characters (accepted - service doesn't enforce minimum length)",
      ...givenUserDataWithPassword("abcd12"),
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

    // === EMAIL VALIDATION - Advanced Security & RFC Compliance ===
    {
      description: "email exceeds RFC 5321 maximum length (254 chars)",
      ...givenUserDataWithVeryLongEmail(),
      ...thenEmailTooLong(),
    },
    {
      description: "email contains consecutive dots",
      ...givenUserDataWithEmail("user..name@example.com"),
      ...thenEmailInvalidFormat(),
    },
    {
      description: "email local part starts with dot",
      ...givenUserDataWithEmail(".username@example.com"),
      ...thenEmailInvalidFormat(),
    },
    {
      description: "email local part ends with dot",
      ...givenUserDataWithEmail("username.@example.com"),
      ...thenEmailInvalidFormat(),
    },
    {
      description: "email contains multiple @ symbols",
      ...givenUserDataWithEmail("user@name@example.com"),
      ...thenEmailInvalidFormat(),
    },
    {
      description: "email contains whitespace",
      ...givenUserDataWithEmail("user name@example.com"),
      ...thenEmailInvalidFormat(),
    },
    {
      description: "email missing TLD (top-level domain)",
      ...givenUserDataWithEmail("user@localhost"),
      ...thenEmailInvalidFormat(),
    },

    // === PASSWORD VALIDATION - Security Policies ===
    {
      description: "password exceeds maximum length (128 chars)",
      ...givenUserDataWithVeryLongPassword(),
      ...thenPasswordTooLong(),
    },
    {
      description: "password contains only whitespace characters",
      ...givenUserDataWithWhitespacePassword(),
      ...thenPasswordInvalidContent(),
    },
    {
      description: "password is a common weak password (password)",
      ...givenUserDataWithCommonPassword("password"),
      ...thenPasswordTooCommon(),
    },
    {
      description: "password is a common weak password (123456)",
      ...givenUserDataWithCommonPassword("123456"),
      ...thenPasswordTooCommon(),
    },
    {
      description: "password is the same as email",
      ...givenUserDataWithPasswordSameAsEmail(),
      ...thenPasswordMatchesEmail(),
    },

    // === NAME VALIDATION - Data Quality & Internationalization ===
    {
      description: "name is too short (single character)",
      ...givenUserDataWithSingleCharName(),
      ...thenNameTooShort(),
    },
    {
      description: "name exceeds maximum length (100 chars)",
      ...givenUserDataWithVeryLongName(),
      ...thenNameTooLong(),
    },
    {
      description: "name contains only numbers",
      ...givenUserDataWithNumericName(),
      ...thenNameInvalidContent(),
    },
    {
      description: "name contains only special characters",
      ...givenUserDataWithSpecialCharsOnlyName(),
      ...thenNameInvalidContent(),
    },
    {
      description: "name with valid hyphen (Mary-Jane)",
      ...givenUserDataWithValidComplexName("Mary-Jane"),
      ...thenValidationSucceeds(),
    },
    {
      description: "name with valid apostrophe (O'Connor)",
      ...givenUserDataWithValidComplexName("O'Connor"),
      ...thenValidationSucceeds(),
    },
    {
      description: "name with international characters (Владимир)",
      ...givenUserDataWithValidInternationalName("Владимир"),
      ...thenValidationSucceeds(),
    },
    {
      description: "name with international characters (José García)",
      ...givenUserDataWithValidInternationalName("José García"),
      ...thenValidationSucceeds(),
    },
  ];

  testUserRegistrationServiceRoutine(() => {
    const userRepository = new UserRepositoryStub();
    const emailSender = new EmailSenderStub();
    const weakPasswordChecker = new WeakPasswordCheckerStub();
    const service = new UserRegistrationService(userRepository, emailSender, weakPasswordChecker);

    return {
      service,
      userRepository,
      emailSender,
      weakPasswordChecker,
    };
  }, new TestParameter(validationCases));
});
