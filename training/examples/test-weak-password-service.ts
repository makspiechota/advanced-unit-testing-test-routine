/**
 * Example: Testing the Weak Password Checker Service
 *
 * This demonstrates how to use the weak password checker HTTP service
 * directly via HTTP requests.
 *
 * Make sure the service is running:
 * npm run start:weak-password
 *
 * Then run this example:
 * npm run example:weak-password
 */

interface PasswordCheckResponse {
  isWeak: boolean;
  reason?: string;
  error?: string;
}

interface HealthResponse {
  status: string;
  service: string;
  weakPasswordsLoaded: number;
}

interface WeakPasswordCountResponse {
  count: number;
}

async function testWeakPasswordService() {
  const baseUrl = "http://localhost:3004";

  console.log("Testing Weak Password Checker Service...\n");

  // Test 1: Health check
  console.log("1. Health check:");
  try {
    const response = await fetch(`${baseUrl}/health`);
    const data = await response.json() as HealthResponse;
    console.log("   Status:", JSON.stringify(data, null, 2));
    console.log();
  } catch (error) {
    console.error("   Error:", (error as Error).message);
    console.log("   Make sure the service is running: npm run start:weak-password\n");
    return;
  }

  // Test 2: Check a weak password
  console.log("2. Checking known weak password ('password123'):");
  try {
    const response = await fetch(`${baseUrl}/check`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: "password123" }),
    });
    const data = await response.json() as PasswordCheckResponse;
    console.log("   Result:", JSON.stringify(data, null, 2));
    console.log();
  } catch (error) {
    console.error("   Error:", (error as Error).message, "\n");
  }

  // Test 3: Check a strong password
  console.log("3. Checking strong password ('X9$mK#2pQ!vL8@nR'):");
  try {
    const response = await fetch(`${baseUrl}/check`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: "X9$mK#2pQ!vL8@nR" }),
    });
    const data = await response.json() as PasswordCheckResponse;
    console.log("   Result:", JSON.stringify(data, null, 2));
    console.log();
  } catch (error) {
    console.error("   Error:", (error as Error).message, "\n");
  }

  // Test 4: Check common weak passwords
  console.log("4. Checking multiple weak passwords:");
  const weakPasswords = ["password", "123456", "qwerty", "admin", "letmein"];
  for (const password of weakPasswords) {
    try {
      const response = await fetch(`${baseUrl}/check`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await response.json() as PasswordCheckResponse;
      console.log(`   "${password}": ${data.isWeak ? "WEAK" : "STRONG"} ${data.reason ? `(${data.reason})` : ""}`);
    } catch (error) {
      console.error(`   "${password}": Error - ${(error as Error).message}`);
    }
  }
  console.log();

  // Test 5: Check edge cases
  console.log("5. Testing edge cases:");
  const edgeCases = [
    { password: "", description: "empty password" },
    { password: "aaaa", description: "repeated characters" },
    { password: "12345", description: "only numbers" },
  ];

  for (const testCase of edgeCases) {
    try {
      const response = await fetch(`${baseUrl}/check`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: testCase.password }),
      });
      const data = await response.json() as PasswordCheckResponse;
      console.log(`   ${testCase.description}: ${data.isWeak ? "WEAK" : "STRONG"} ${data.reason ? `(${data.reason})` : ""}`);
    } catch (error) {
      console.error(`   ${testCase.description}: Error - ${(error as Error).message}`);
    }
  }
  console.log();

  // Test 6: Get weak password count
  console.log("6. Getting weak password database count:");
  try {
    const response = await fetch(`${baseUrl}/weak-passwords/count`);
    const data = await response.json() as WeakPasswordCountResponse;
    console.log("   Total weak passwords in database:", data.count);
    console.log();
  } catch (error) {
    console.error("   Error:", (error as Error).message, "\n");
  }

  console.log("=".repeat(60));
  console.log("Testing completed!");
  console.log("The service can identify weak passwords from a database");
  console.log("of common weak passwords and simple patterns.");
}

testWeakPasswordService().catch(console.error);
