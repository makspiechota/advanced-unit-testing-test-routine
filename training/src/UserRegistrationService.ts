import { IUserRepository } from './application/ports/user-repository/user-repository.interface';
import { IEmailSender } from './application/ports/email-sender/email-sender.interface';

export interface UserData {
  email: string;
  name: string;
  password: string;
}

export interface RegistrationResult {
  success: boolean;
  userId?: number;
  error?: string;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * UserRegistrationService
 *
 * This service orchestrates user registration using hexagonal architecture.
 * It depends on ports (interfaces) rather than concrete implementations.
 */
export class UserRegistrationService {
  constructor(
    private userRepository: IUserRepository,
    private emailSender: IEmailSender
  ) {}

  /**
   * Validates user data for registration
   * @param userData - User data to validate
   * @returns ValidationResult with valid flag and optional error message
   */
  validateUserData(userData: UserData): ValidationResult {
    // Email validation
    if (!userData.email || userData.email.trim() === '') {
      return { valid: false, error: 'Invalid email format' };
    }

    // RFC 5321: Maximum email length is 254 characters
    if (userData.email.length > 254) {
      return { valid: false, error: 'Email exceeds maximum length of 254 characters' };
    }

    // Enhanced email format validation (RFC compliant)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userData.email)) {
      return { valid: false, error: 'Invalid email format' };
    }

    // Check for consecutive dots
    if (userData.email.includes('..')) {
      return { valid: false, error: 'Invalid email format' };
    }

    // Check for leading/trailing dots in local part
    const [localPart] = userData.email.split('@');
    if (localPart.startsWith('.') || localPart.endsWith('.')) {
      return { valid: false, error: 'Invalid email format' };
    }

    // Name validation
    if (!userData.name || userData.name.trim() === '') {
      return { valid: false, error: 'Name is required' };
    }

    const trimmedName = userData.name.trim();

    // Minimum name length
    if (trimmedName.length < 2) {
      return { valid: false, error: 'Name must be at least 2 characters' };
    }

    // Maximum name length
    if (trimmedName.length > 100) {
      return { valid: false, error: 'Name exceeds maximum length of 100 characters' };
    }

    // Name must contain at least one letter (allow unicode letters)
    // Reject pure numbers or pure special characters
    const hasLetter = /\p{L}/u.test(trimmedName);
    if (!hasLetter) {
      return { valid: false, error: 'Name must contain valid characters' };
    }

    // Password validation
    if (!userData.password || userData.password.length < 6) {
      return { valid: false, error: 'Password must be at least 6 characters' };
    }

    // Maximum password length (bcrypt limit and DoS prevention)
    if (userData.password.length > 128) {
      return { valid: false, error: 'Password exceeds maximum length of 128 characters' };
    }

    // Password cannot be only whitespace
    if (userData.password.trim() === '') {
      return { valid: false, error: 'Password cannot contain only whitespace' };
    }

    // Check against common weak passwords
    const commonPasswords = ['password', '123456', '12345678', 'qwerty', 'abc123'];
    if (commonPasswords.includes(userData.password.toLowerCase())) {
      return { valid: false, error: 'Password is too common' };
    }

    // Password cannot be the same as email
    if (userData.password === userData.email) {
      return { valid: false, error: 'Password cannot be the same as email' };
    }

    return { valid: true };
  }

  async registerUser(userData: UserData): Promise<RegistrationResult> {
    try {
      // 1. Validate input (email format, required fields)
      const validation = this.validateUserData(userData);
      if (!validation.valid) {
        return {
          success: false,
          error: validation.error
        };
      }

      // 2. Check if user already exists in database
      const existingUser = await this.userRepository.findByEmail(userData.email);
      if (existingUser) {
        return {
          success: false,
          error: 'User with this email already exists'
        };
      }

      // 3. Hash the password (simple implementation for this exercise)
      const passwordHash = userData.password + '-hashed';

      // 4. Save new user to database
      const newUser = await this.userRepository.createUser({
        email: userData.email,
        name: userData.name,
        passwordHash
      });

      // 5. Send welcome email
      await this.emailSender.sendEmail({
        to: userData.email,
        subject: 'Welcome to Our Service!',
        body: `Hello ${userData.name},\n\nWelcome to our service! Your account has been created successfully.`
      });

      return {
        success: true,
        userId: newUser.id
      };
    } catch (error) {
      return {
        success: false,
        error: (error as Error).message
      };
    }
  }

}
