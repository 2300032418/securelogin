Feature: Billing and Audit Navigation
  As a logged in user
  I want to be able to navigate to the Manage Billing and Audit Logs pages from the Dashboard
  So that I can view my subscription and security logs

  Background:
    Given I am a registered user with username "admin_nav" and password "Admin123!"
    And I am logged in with username "admin_nav" and password "Admin123!"

  Scenario: User can navigate to Audit Logs and Manage Billing
    Given I am on the dashboard page
    When I click the "Audit Logs" button
    Then I should be on the audit logs page
    When I click the "Manage Billing" button
    Then I should be on the billing page
