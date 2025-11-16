# Advanced Unit Testing Workshop: Data-Driven Testing, BDD & AI Agents

## Part I: Data-Driven Testing

## Prerequisites

1. **Node.js** (v18 or higher)
2. **Docker and Docker Compose**
3. **npm** or **yarn**
4. A code editor (VS Code recommended)

---

## Setup Instructions

### Quick Start 🚀

**1. Install Dependencies**

```bash
npm install
```

**2. Start All Services**

```bash
npm start
```

This command will:
- Start PostgreSQL database (port 5432)
- Start Email Services (ports 3002, 3003)
- Initialize database schema
- Verify all services are running

**3. Verify Setup**

```bash
npm test
```

All tests should pass. You're ready to start!

**4. When Done**

```bash
npm stop
```

To completely clean up (removes database data):
```bash
npm run docker:clean
```

---

## Background: Test Routine Pattern

For participants who didn't attend Workshop 1, here's a quick overview:

**Test Routine Pattern** separates test logic from test orchestration:

```typescript
// Test Routine: defines behavioral contract
export function testUserRepositoryRoutine(repo: IUserRepository) {
  describe('IUserRepository contract', () => {
    it('should create user', async () => { /* test logic */ });
    it('should reject duplicate', async () => { /* test logic */ });
  });
}

// UNIT test: uses in-memory stub
describe('UNIT', () => {
  const repo = new InMemoryUserRepository();
  testUserRepositoryRoutine(repo);  // Same tests
});

// INTEGRATION test: uses real database adapter
describe('INTEGRATION', () => {
  const repo = new PostgresqlUserRepository();
  testUserRepositoryRoutine(repo);  // Same tests!
});
```

**Key benefits:**
- Write tests once, run against multiple implementations
- Guarantee all implementations satisfy the same contract
- Separate unit tests (in-memory, fast) from integration tests (real services, slower)

**Project structure:**
```
src/
├── application/ports/          # Interfaces + Test Routines + Stubs
│   └── user-repository/
│       ├── user-repository.interface.ts
│       ├── __tests__/user-repository.test-routine.ts
│       └── stub/user-repository.stub.ts
└── infrastructure/adapters/    # Real implementations
    └── user-repository-postgresql/
        └── user-repository-postgresql.adapter.ts
```

---

## Part 1: Data-Driven Testing Exercise

### Your Task

The `UserRegistrationService` has a `validateUserData()` method that validates user input. Your job: **write tests for 10 validation scenarios** listed below.

**Important:**
- Validation logic is **already implemented** in `UserRegistrationService.validateUserData()`
- Focus on **writing tests only**
- The method returns `{ valid: boolean, error?: string }`
- Write tests for the validation use cases presented below.

### Validation Scenarios

Write test for each scenario:

#### Email Validation

1. **Email without @ symbol**
   - Data: `{ email: 'invalid-email', name: 'Jan Kowalski', password: 'password123' }`
   - Expected: `{ valid: false, error: 'Invalid email format' }`

2. **Email without domain**
   - Data: `{ email: 'test@', name: 'Jan Kowalski', password: 'password123' }`
   - Expected: `{ valid: false, error: 'Invalid email format' }`

3. **Empty email**
   - Data: `{ email: '', name: 'Jan Kowalski', password: 'password123' }`
   - Expected: `{ valid: false, error: 'Invalid email format' }`

4. **Email without username (domain only)**
   - Data: `{ email: '@example.com', name: 'Jan Kowalski', password: 'password123' }`
   - Expected: `{ valid: false, error: 'Invalid email format' }`

#### Password Validation

5. **Password too short (less than 6 characters)**
   - Data: `{ email: 'test@example.com', name: 'Jan Kowalski', password: '12345' }`
   - Expected: `{ valid: false, error: 'Password must be at least 6 characters' }`

6. **Password exactly 6 characters (edge case)**
   - Data: `{ email: 'test@example.com', name: 'Jan Kowalski', password: '123456' }`
   - Expected: `{ valid: true }` (password is acceptable)

7. **Empty password**
   - Data: `{ email: 'test@example.com', name: 'Jan Kowalski', password: '' }`
   - Expected: `{ valid: false, error: 'Password must be at least 6 characters' }`

#### Name Validation

8. **Empty name**
   - Data: `{ email: 'test@example.com', name: '', password: 'password123' }`
   - Expected: `{ valid: false, error: 'Name is required' }`

9. **Name with only whitespace**
   - Data: `{ email: 'test@example.com', name: '   ', password: 'password123' }`
   - Expected: `{ valid: false, error: 'Name is required' }`

#### Happy Path

10. **All data valid**
    - Data: `{ email: 'jan.kowalski@example.com', name: 'Jan Kowalski', password: 'securePassword123' }`
    - Expected: `{ valid: true }`

### Where to Write Tests

Extend test routine: src/__tests__/user-registration-service.test-routine.ts

### How to run the test

npm test -- tests/UserRegistrationService.unit-test.ts

### Running Your Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test -- tests/UserRegistrationService.unit-test.ts 
```

---

## Useful Commands

### Docker Services

```bash
# View all running containers
docker compose ps

# View logs from all services
npm run docker:logs

# Restart all services
npm run docker:restart

# Stop services
npm stop

# Clean everything (removes data)
npm run docker:clean
```

---

## Common Issues

### Docker Issues

- **"Cannot connect to Docker daemon"**
  - Make sure Docker Desktop is running
  - On Linux: `sudo systemctl start docker`

- **"Port already in use"**
  - Stop services using ports 5432, 3002, or 3003
  - Or change ports in `docker-compose.yml`

- **Services not starting**
  - Check logs: `npm run docker:logs`
  - Clean restart: `npm run docker:clean && npm start`

- **Database connection refused**
  - Wait a few seconds for PostgreSQL to start
  - Check status: `docker compose ps`

### Test Issues

- **Tests failing unexpectedly**
  - Ensure services are running: `npm start`
  - Check database is initialized: `npm run setup:db`
  - Clear test cache: `npm test -- --clearCache`

---
