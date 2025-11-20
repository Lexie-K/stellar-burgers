/// <reference types="cypress" />
interface Ingredient {
  _id: string;
  name: string;
  type: string;
  proteins: number;
  fat: number;
  carbohydrates: number;
  calories: number;
  price: number;
  image: string;
  image_large: string;
  image_mobile: string;
}

declare namespace Cypress {
  interface Chainable {
    addIngredientByClick(name: string): Chainable<JQuery<HTMLElement>>;
  }
}

const API_BASE_URL = Cypress.env('BURGER_API_URL');

const constructorMainList = '[data-testid="constructor-mainList"]';
const constructorItem = '[data-testid="constructor-item"]';
const ingredientItem = '[data-testid="ingredient-item"]';
const ingredientCounter = '[data-testid="counter"]';
const topBun = '[data-testid="top-bun"]';
const modalIngredient = '[data-testid="modal"]';
const modalOverlay = '[data-testid="modal-overlay"]';
const testSauce: string = 'Соус Spicy-X';
const testMainIngredient: string = 'Филе Люминесцентного тетраодонтимформа';
const testInitialBun: string = 'Краторная булка N-200i';
const testReplacedBun: string = 'Флюоресцентная булка R2-D3';
const testBunName: string = 'Флюоресцентная булка R2-D3';
const testMainName1: string = 'Биокотлета из марсианской Магнолии';
const testMainName2: string = 'Кристаллы марсианских альфа-сахаридов';
const mockOrderNumber: string = '1000';

const modalOrder: string = '[data-testid="modal"]';
const orderNumberDisplay: string = '[data-testid="order-number"]';

const ACCESS_TOKEN_COOKIE_NAME = 'accessToken';
const RAW_ACCESS_TOKEN_VALUE = 'eyXVCJ9.eyk5fQ.z006ZeM';
const MOCK_REFRESH_TOKEN: string = 'df143df';

const loginUrl = `${API_BASE_URL}/auth/login`;
const userUrl = `${API_BASE_URL}/auth/user`;
const orderUrl = `${API_BASE_URL}/orders`;
const ingredientsUrl = `${API_BASE_URL}/ingredients`;

describe('Testing UX, e2e flow', () => {
  beforeEach(() => {
    const ingredientsUrl = `${API_BASE_URL}/ingredients`;

    cy.intercept('GET', ingredientsUrl, {
      fixture: 'ingredients.json'
    }).as('getIngredients');

    cy.visit('http://localhost:4000');
  });

  it('should display all ingredients after data is loaded', () => {
    cy.get(ingredientItem)
      .should('exist')
      .and('be.visible')
      .and('have.length.gt', 0);
  });

  it('should correctly add an ingredient to constructor', () => {
    const testMainIngredient: string = 'Филе Люминесцентного тетраодонтимформа';

    cy.contains(testMainIngredient)
      .closest(ingredientItem)
      .as('targetIngredient');

    cy.get('@targetIngredient').find('button').click();
    cy.get(constructorMainList).within(() => {
      cy.get(constructorItem).should('exist').and('have.length', 1);
    });
  });

  it('should correctly add ingredients or replace a bun type of ingredient', () => {
    const addIngredientAndCheckCounter = (
      name: string,
      expectedCounter: string
    ) => {
      cy.contains(name).closest(ingredientItem).as('targetIngredient');
      cy.get('@targetIngredient').find('button').click();
      cy.get(constructorMainList).within(() => {
        cy.get(constructorItem).should('exist');
      });
      cy.get('@targetIngredient')
        .find(ingredientCounter)
        .invoke('text')
        .should('equal', expectedCounter);
    };
    addIngredientAndCheckCounter(testMainIngredient, '1');
    cy.get(constructorItem).should('have.length', 1);

    addIngredientAndCheckCounter(testInitialBun, '2');
    cy.get(constructorItem).should('have.length', 3);
    cy.get(topBun).should('contain', testInitialBun);

    addIngredientAndCheckCounter(testReplacedBun, '2');
    cy.get(topBun)
      .should('contain', testReplacedBun)
      .and('not.contain', testInitialBun);

    cy.get(constructorItem).should('have.length', 3);
  });
  it('should open modal when ingredient item is clicked', () => {
    cy.contains(testSauce).closest(ingredientItem).as('targetIngredient');
    cy.get('@targetIngredient').click();
    cy.get(modalIngredient).should('be.visible');
  });
  it('should close modal by clicking the close button', () => {
    cy.contains(testSauce).closest(ingredientItem).as('targetIngredient');
    cy.get('@targetIngredient').click();
    cy.get(modalIngredient).as('targetModal').should('be.visible');
    cy.get('@targetModal').find('button').click();
    cy.get('@targetModal').should('not.exist');
  });
  it('should close modal by clicking on overlay', () => {
    cy.contains(testSauce).closest(ingredientItem).as('targetIngredient');
    cy.get('@targetIngredient').click();
    cy.get(modalIngredient).as('targetModal').should('be.visible');
    cy.get(modalOverlay).click({ force: true });
    cy.get('@targetModal').should('not.exist');
  });
});

describe('Order Creation flow by authenticated user', () => {
  Cypress.Commands.add('addIngredientByClick', (name: string) => {
    cy.contains(name).closest(ingredientItem).find('button').click();
  });

  const login = () => {
    localStorage.setItem('refreshToken', MOCK_REFRESH_TOKEN);

    cy.setCookie(ACCESS_TOKEN_COOKIE_NAME, RAW_ACCESS_TOKEN_VALUE);
  };

  describe('Order Creation flow by authenticated user', () => {
    const userUrl = `${API_BASE_URL}/auth/user`;
    const orderUrl = `${API_BASE_URL}/orders`;
    const ingredientsUrl = `${API_BASE_URL}/ingredients`;
    const refreshUrl = `${API_BASE_URL}/auth/token`;

    before(() => {
      cy.intercept('GET', ingredientsUrl, {
        fixture: 'ingredients.json'
      }).as('getIngredients');
    });

    beforeEach(() => {
      cy.session(
        'loggedUser',
        () => {
          cy.intercept('GET', userUrl, {
            fixture: 'user.json',
            statusCode: 200
          }).as('getUserData');

          cy.intercept('POST', refreshUrl, {
            fixture: 'user.json',
            statusCode: 200
          }).as('refreshToken');

          login();

          cy.visit('http://localhost:4000');
          cy.wait('@getIngredients');
          cy.wait('@getUserData');
        },
        {
          validate: () => {
            cy.getCookie(ACCESS_TOKEN_COOKIE_NAME).should('exist');
            cy.window().then((win) => {
              expect(win.localStorage.getItem('refreshToken')).to.eq(
                MOCK_REFRESH_TOKEN
              );
            });
          }
        }
      );
      cy.intercept('GET', ingredientsUrl, { fixture: 'ingredients.json' }).as(
        'getIngredients'
      );
      cy.intercept('GET', userUrl, { fixture: 'user.json' }).as('getUserData');
      cy.intercept('POST', refreshUrl, { fixture: 'user.json' }).as(
        'refreshToken'
      );
      cy.visit('http://localhost:4000');
      cy.wait('@getIngredients');
    });

    it('should create an order, display the number, and clear the constructor', () => {
      cy.addIngredientByClick(testBunName);
      cy.get(constructorItem).should('have.length', 2);

      cy.addIngredientByClick(testMainName1);
      cy.addIngredientByClick(testMainName2);
      cy.get(constructorItem).should('have.length', 4);

      cy.intercept('POST', orderUrl, (req) => {
        expect(req.headers).to.have.property(
          'authorization',
          `Bearer ${RAW_ACCESS_TOKEN_VALUE}`
        );

        expect(req.body.ingredients).to.be.an('array').and.not.be.empty;

        req.reply({
          fixture: 'orderData.json',
          statusCode: 200
        });
      }).as('postOrder');

      cy.contains('Оформить заказ').click();

      cy.wait('@postOrder');
      cy.get(modalOrder).as('orderModal').should('be.visible');

      cy.get(orderNumberDisplay).should('have.text', mockOrderNumber);

      cy.get('@orderModal').find('button').click();
      cy.get('@orderModal').should('not.exist');

      cy.get(constructorMainList).should('not.contain', testBunName);
      cy.get(constructorMainList).should('not.contain', testMainName1);
      cy.get(constructorMainList).should('not.contain', testMainName2);

      cy.get(constructorItem).should('not.exist');
    });
  });
});
