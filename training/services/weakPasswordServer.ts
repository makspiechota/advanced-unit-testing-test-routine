import express, { Request, Response } from 'express';

const PORT = 3004;
const app = express();

// Middleware to parse JSON
app.use(express.json());

interface PasswordCheckRequest {
  password: string;
}

interface PasswordCheckResponse {
  isWeak: boolean;
  reason?: string;
  error?: string;
}

/**
 * List of common weak passwords
 * Based on real-world data from password breach databases
 */
const COMMON_WEAK_PASSWORDS = [
  // Most common passwords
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

  // Common patterns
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
];

/**
 * Weak Password Checker Service
 * Provides an HTTP API to check if a password is commonly used and weak
 */
async function checkPassword(request: PasswordCheckRequest): Promise<PasswordCheckResponse> {
  const { password } = request;

  // Validate request
  if (password === undefined || password === null) {
    return {
      isWeak: false,
      error: 'Password is required',
    };
  }

  // Empty password is considered weak
  if (password === '') {
    return {
      isWeak: true,
      reason: 'Empty password',
    };
  }

  // Check against common weak passwords (case-insensitive)
  const passwordLower = password.toLowerCase();
  if (COMMON_WEAK_PASSWORDS.includes(passwordLower)) {
    return {
      isWeak: true,
      reason: 'Password is in common weak password list',
    };
  }

  // Check for simple patterns
  if (/^(.)\1+$/.test(password)) {
    // All same character (e.g., "aaaa", "1111")
    return {
      isWeak: true,
      reason: 'Password contains only repeated characters',
    };
  }

  if (/^[0-9]+$/.test(password)) {
    // Only numbers
    return {
      isWeak: true,
      reason: 'Password contains only numbers',
    };
  }

  // Password is not in known weak password list
  return {
    isWeak: false,
  };
}

// POST endpoint for checking if password is weak
app.post('/check', async (req: Request, res: Response) => {
  try {
    const passwordRequest = req.body as PasswordCheckRequest;

    console.log(`Checking password strength...`);

    const result = await checkPassword(passwordRequest);

    if (result.error) {
      res.status(400).json(result);
    } else {
      res.json(result);
    }
  } catch (error) {
    console.error('Error checking password:', error);
    res.status(500).json({
      isWeak: false,
      error: 'Internal server error',
    });
  }
});

// GET endpoint to retrieve weak password count (for debugging)
app.get('/weak-passwords/count', (req: Request, res: Response) => {
  res.json({
    count: COMMON_WEAK_PASSWORDS.length,
  });
});

// GET endpoint to retrieve weak password list (for debugging)
app.get('/weak-passwords', (req: Request, res: Response) => {
  res.json({
    count: COMMON_WEAK_PASSWORDS.length,
    passwords: COMMON_WEAK_PASSWORDS,
  });
});

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'weak-password-checker',
    weakPasswordsLoaded: COMMON_WEAK_PASSWORDS.length
  });
});

// Start the server
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Weak Password Checker Service listening on port ${PORT}`);
    console.log('Ready to check passwords via HTTP POST /check');
    console.log(`Configuration:`);
    console.log(`  - Weak passwords in database: ${COMMON_WEAK_PASSWORDS.length}`);
    console.log(`Health check available at: http://localhost:${PORT}/health`);
    console.log(`\nExample request:`);
    console.log(`  curl -X POST http://localhost:${PORT}/check \\`);
    console.log(`    -H "Content-Type: application/json" \\`);
    console.log(`    -d '{"password": "password123"}'`);
  });
}

export default app;
