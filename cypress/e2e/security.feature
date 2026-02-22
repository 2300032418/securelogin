Feature: Authentication and Security Dashboard Modules

  Background:
    # Common background steps can be added here if necessary

  Scenario: 1) Successful login redirects to dashboard and shows username
    Given a user is on the login page
    When the user submits valid credentials
    Then the user should be redirected to the dashboard
    And the username should be visible on the dashboard

  Scenario: 2) 5 wrong attempts locks account and shows lock message
    Given a user is on the login page
    When the user submits invalid credentials 5 times
    Then the account should be locked and an error message shown

  Scenario: 3) Successful login creates AuditLog entry
    Given an authenticated user is on the dashboard
    When the user navigates to the Audit Logs page
    Then the Audit Logs table should contain a "Successful login" entry

  Scenario: 4) Sessions page shows current session and revoke works
    Given an authenticated user is on the dashboard
    When the user navigates to the Sessions page
    Then the current session should be visible in the list
    When the user clicks the revoke all sessions button
    Then a success request is sent and other sessions are revoked

  Scenario: 5) MFA enable requires OTP verification
    Given a user with MFA enabled is on the login page
    When the user submits valid credentials
    Then an OTP verification field should appear
    When the user enters the correct OTP
    Then the user should be redirected to the dashboard

  Scenario: 6) Access admin page blocked for non-admin
    Given a non-admin user is authenticated
    When the user navigates directly to "/admin/users"
    Then the user should be redirected to the dashboard
