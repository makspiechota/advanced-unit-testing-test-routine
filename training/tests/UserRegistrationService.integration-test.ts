import {
  describe,
  beforeAll,
  afterAll,
  beforeEach,
  afterEach,
} from "@jest/globals";
import { Pool } from "pg";
import { UserRegistrationService } from "../src/UserRegistrationService";
import { UserRepositoryPostgresqlAdapter } from "../src/infrastructure/adapters/user-repository-postgresql/user-repository-postgresql.adapter";
import { EmailSenderHttpReliableAdapter } from "../src/infrastructure/adapters/email-sender-http-reliable/email-sender-http-reliable.adapter";
import { WeakPasswordCheckerHttpAdapter } from "../src/infrastructure/adapters/weak-password-checker-http/weak-password-checker-http.adapter";
import {
  testUserRegistrationServiceRoutine,
  ValidationTestCase,
  TestParameter,
  // BDD helper functions
  givenUserDataWithEmail,
  givenUserDataWithPassword,
  givenUserDataWithName,
  givenValidUserData,
  givenUserDataWithCommonPassword,
  thenEmailFormatInvalid,
  thenPasswordTooShort,
  thenPasswordTooWeak,
  thenPasswordTooCommon,
  thenNameRequired,
  thenValidationSucceeds,
} from "../src/__tests__/user-registration-service.test-routine";

/**
 * INTEGRATION TEST for UserRegistrationService using real adapters
 *
 * This test orchestrates the execution of the test routine with real implementations:
 * - UserRepositoryPostgresqlAdapter (connects to PostgreSQL database)
 * - EmailSenderHttpReliableAdapter (connects to reliable email service)
 * - WeakPasswordCheckerHttpAdapter (connects to weak password service)
 *
 * Since the adapters connect to real external services, this IS an INTEGRATION test -
 * it CROSSES the memory boundary.
 *
 * Prerequisites:
 * - PostgreSQL database running on localhost:5432
 * - Reliable email service running on localhost:3003
 * - Weak password service running on localhost:3004
 * - Run: docker-compose up -d && npm run services:start
 */
describe("UserRegistrationService - INTEGRATION (Real Adapters)", () => {
  let cleanupPool: Pool;
  let currentUserRepository: UserRepositoryPostgresqlAdapter | null = null;

  beforeAll(async () => {
    // Set up cleanup pool for database
    cleanupPool = new Pool({
      host: "localhost",
      port: 5432,
      database: "user_registration",
      user: "testuser",
      password: "testpass",
    });

    // Increase timeout for integration tests
    jest.setTimeout(30000);
  });

  beforeEach(async () => {
    // Clean database before each test
    await cleanupPool.query("DELETE FROM users");
  });

  afterEach(async () => {
    // Close repository connection after each test
    if (currentUserRepository) {
      await currentUserRepository.close();
      currentUserRepository = null;
    }
  });

  afterAll(async () => {
    // Clean up database connections
    await cleanupPool.end();
  });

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

    // Password validation - Length
    {
      description: "password is too short (less than 6 characters)",
      ...givenUserDataWithPassword("12345"),
      ...thenPasswordTooShort(),
    },
    {
      description: "password is empty",
      ...givenUserDataWithPassword(""),
      ...thenPasswordTooShort(),
    },

    // Password validation - Weak passwords detected by third-party service
    {
      description: "password is common weak password (password)",
      ...givenUserDataWithCommonPassword("password"),
      ...thenPasswordTooCommon(),
    },
    {
      description: "password is common weak password (123456)",
      ...givenUserDataWithCommonPassword("123456"),
      ...thenPasswordTooCommon(),
    },
    {
      description: "password is common weak password (qwerty)",
      ...givenUserDataWithCommonPassword("qwerty"),
      ...thenPasswordTooCommon(),
    },
    {
      description: "password is all numbers (only numbers pattern)",
      ...givenUserDataWithPassword("987654321"),
      ...thenPasswordTooWeak(),
    },
    {
      description: "password is all same character (repetitive pattern)",
      ...givenUserDataWithPassword("aaaaaaaa"),
      ...thenPasswordTooWeak(),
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

  // Act: Execute the test routine with the factory that creates real adapter instances
  testUserRegistrationServiceRoutine(() => {
    // Create fresh instances for each test
    const userRepository = new UserRepositoryPostgresqlAdapter();
    const emailSender = new EmailSenderHttpReliableAdapter("localhost", 3003);
    const weakPasswordChecker = new WeakPasswordCheckerHttpAdapter("http://localhost:3004");
    const service = new UserRegistrationService(userRepository, emailSender, weakPasswordChecker);

    // Keep track for cleanup
    currentUserRepository = userRepository;

    return {
      service,
      userRepository,
      emailSender,
      weakPasswordChecker,
    };
  }, new TestParameter(validationCases));
});
