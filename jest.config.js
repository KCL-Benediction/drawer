module.exports = {
  setupFilesAfterEnv: ['<rootDir>/tests/setupFilesAfterEnv.ts'],
  testEnvironment: 'jsdom',
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.d.ts'],
};
