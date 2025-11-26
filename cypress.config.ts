import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    // ⬅️ Define properties directly here
    //    (This is cleaner and prevents the 'this' error)
    baseUrl: 'http://localhost:4000', // Example base URL
    supportFile: 'cypress/support/e2e.ts',
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',

    // Use setupNodeEvents ONLY for Node-specific logic (e.g., plugins, file reading)
    setupNodeEvents(on, config) {
      // Implement Node event listeners here
      // For example, setting an environment variable:
      config.env.BURGER_API_URL = 'https://norma.education-services.ru/api';

      return config; // ALWAYS return the config object
    }
  }
});
