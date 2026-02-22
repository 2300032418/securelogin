import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";

Given("I open the signup page", () => {
  cy.visit("/signup");
});

When('I signup with password {string}', (pwd) => {
  const user = "user" + Math.random().toString(36).substring(2, 8);
  cy.get('[data-cy="su-username"]').clear().type(user);
  cy.get('[data-cy="su-email"]').clear().type(user + "@gmail.com");
  cy.get('[data-cy="su-password"]').clear().type(pwd);
  cy.get('[data-cy="su-submit"]').click();
});

When('I signup with username {string} and password {string}', (username, pwd) => {
  // Ensure uniqueness even for boundary tests by using a unique email
  const user = username + Math.random().toString(36).substring(2, 6);
  cy.get('[data-cy="su-username"]').clear().type(username === "ab" || username === "abc" ? username : user);
  cy.get('[data-cy="su-email"]').clear().type(user + "@gmail.com");
  cy.get('[data-cy="su-password"]').clear().type(pwd);
  cy.get('[data-cy="su-submit"]').click();
});

Then("I should see an error message", () => {
  cy.get('[data-cy="su-msg"]').should("be.visible").and("have.class", "error");
});

Then("I should see success message {string}", (expectedMsg) => {
  cy.get('[data-cy="su-msg"]').should("be.visible")
    .and("have.class", "success")
    .and("contain", expectedMsg);
});

Then("I should see success message", () => {
  cy.get('[data-cy="su-msg"]').should("be.visible").and("have.class", "success");
});