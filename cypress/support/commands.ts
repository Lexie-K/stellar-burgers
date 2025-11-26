/// <reference types="cypress" />
// ***********************************************
// cypress/support/index.d.ts (or e2e.d.ts)

declare namespace Cypress {
  interface Chainable {
    /**
     * Custom command to find an ingredient by name and click its "Add" button.
     * @example cy.addIngredientByClick('Флюоресцентная булка R2-D3')
     */
    addIngredientByClick(name: string): Chainable<JQuery<HTMLElement>>;
  }
}

// cypress/support/commands.ts

// The implementation of the command
Cypress.Commands.add('addIngredientByClick', (name: string) => {
  // Note: The selector definition should be available globally or defined here
  const ingredientItem = '[data-testid="ingredient-item"]';

  cy.contains(name).closest(ingredientItem).find('button').click();
});
