import { Given, When, Then } from "@badeball/cypress-cucumber-preprocessor";

// Utility login function for tests
const loginApi = (username, password) => {
    cy.request("POST", "http://localhost:8000/api/auth/login/", {
        username,
        password
    }).then((res) => {
        window.localStorage.setItem("access", res.body.access);
    });
};

// 1) Successful login redirects to dashboard and shows username
Given("a user is on the login page", () => {
    cy.visit("http://localhost:5173/login");
});

When("the user submits valid credentials", () => {
    // Assuming 'testuser' with 'SecurePass123!' is seeded
    cy.get('input[type="text"]').type("testuser");
    cy.get('input[type="password"]').type("SecurePass123!");
    cy.get('button[type="submit"]').click();
});

Then("the user should be redirected to the dashboard", () => {
    cy.url().should("include", "/dashboard");
});

Then("the username should be visible on the dashboard", () => {
    cy.contains("Welcome back, testuser").should("be.visible");
});

// 2) 5 wrong attempts locks account and shows lock message
When("the user submits invalid credentials 5 times", () => {
    for (let i = 0; i < 5; i++) {
        cy.get('input[type="text"]').clear().type("testuser");
        cy.get('input[type="password"]').clear().type("WrongPassword!");
        cy.get('button[type="submit"]').click();
        cy.wait(500); // Wait between attempts to avoid race conditions
    }
});

Then("the account should be locked and an error message shown", () => {
    cy.contains("locked").should("be.visible");
});

// 3) Successful login creates AuditLog entry
Given("an authenticated user is on the dashboard", () => {
    loginApi("testuser", "SecurePass123!");
    cy.visit("http://localhost:5173/dashboard");
});

When("the user navigates to the Audit Logs page", () => {
    cy.visit("http://localhost:5173/security/logs");
});

Then("the Audit Logs table should contain a {string} entry", (actionName) => {
    cy.contains("td", actionName).should("be.visible");
});

// 4) Sessions page shows current session and revoke works
When("the user navigates to the Sessions page", () => {
    cy.visit("http://localhost:5173/security/sessions");
});

Then("the current session should be visible in the list", () => {
    cy.contains("Current Session").should("be.visible");
});

When("the user clicks the revoke all sessions button", () => {
    cy.intercept('POST', '**/auth/sessions/revoke/').as('revokeReq');
    cy.contains("button", "Logout from all devices").click();
});

Then("a success request is sent and other sessions are revoked", () => {
    cy.wait('@revokeReq').its('response.statusCode').should('eq', 200);
});

// 5) MFA enable requires OTP verification
Given("a user with MFA enabled is on the login page", () => {
    // Assuming a separate seeded user 'mfauser' who has MFA enabled
    cy.visit("http://localhost:5173/login");
});

Then("an OTP verification field should appear", () => {
    cy.get('input[placeholder*="verification code"]').should("be.visible");
});

When("the user enters the correct OTP", () => {
    // Entering a mocked OTP
    cy.get('input[placeholder*="verification code"]').type("123456");
    cy.contains("button", "Verify").click();
});

// 6) Access admin page blocked for non-admin
Given("a non-admin user is authenticated", () => {
    loginApi("testuser", "SecurePass123!"); // Regular user
    cy.visit("http://localhost:5173/dashboard");
});

When("the user navigates directly to {string}", (url) => {
    cy.visit(`http://localhost:5173${url}`);
});

Then("the user should be redirected to the dashboard", () => {
    cy.url().should("include", "/dashboard");
});
