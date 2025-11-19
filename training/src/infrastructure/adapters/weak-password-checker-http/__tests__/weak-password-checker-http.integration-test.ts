import { describe, beforeAll } from "@jest/globals";
import { WeakPasswordCheckerHttpAdapter } from "../weak-password-checker-http.adapter";
import {
  testWeakPasswordCheckerRoutine,
  TestParameter,
  WeakPasswordTestCase,
  // BDD helpers
  givenWeakPassword,
  givenStrongPassword,
  givenInvalidPassword,
  givenCommonWeakPassword,
} from "../../../../application/ports/weak-password-checker/__tests__/weak-password-checker.test-routine";

/**
 * INTEGRATION TEST for WeakPasswordChecker using HTTP adapter
 *
 * This test orchestrates the execution of the test routine with the WeakPasswordCheckerHttpAdapter,
 * which connects to a real weak password API service via HTTP. Since the adapter connects to an
 * external service, this IS an INTEGRATION test - it CROSSES the memory boundary.
 *
 * Prerequisites:
 * - Weak password API service must be running on localhost:3004
 * - Run: npm run start:weak-password
 *
 * The service should provide an endpoint to check if a password is weak.
 */
describe("WeakPasswordChecker - INTEGRATION (HTTP Adapter)", () => {
  const baseUrl = "http://localhost:3004";

  beforeAll(() => {
    // Increase timeout for HTTP requests
    jest.setTimeout(30000);
  });

  // Test cases - use a subset for integration tests (service-based validation)
  const testCases: WeakPasswordTestCase[] = [
    // Known weak passwords that the HTTP service knows about
    {
      description: "common password 'password'",
      ...givenWeakPassword("password"),
    },
    {
      description: "common password '123456'",
      ...givenWeakPassword("123456"),
    },
    {
      description: "common password 'qwerty'",
      ...givenWeakPassword("qwerty"),
    },
    {
      description: "strong password with mixed characters",
      ...givenStrongPassword("X9$mK#2pQ!vL8@nR"),
    },
    {
      description: "strong passphrase",
      ...givenStrongPassword("correct-horse-battery-staple"),
    },
    // Error cases
    {
      description: "empty password",
      ...givenInvalidPassword("", "Password cannot be empty"),
    },
  ];

  // Arrange: Instantiate the HTTP adapter
  const weakPasswordChecker = new WeakPasswordCheckerHttpAdapter(baseUrl);

  // Act: Execute the test routine with the HTTP adapter instance and test cases
  testWeakPasswordCheckerRoutine(() => {
    return weakPasswordChecker;
  }, new TestParameter(testCases));
});
