Feature: Dashboard Navigation
  As a logged in user
  I want to be able to navigate the dashboard tabs and buttons
  So that I can access various security pages

  Background:
    Given I am a registered user with username "admin_nav" and password "Admin123!"
    And I am logged in with username "admin_nav" and password "Admin123!"

  Scenario: User can navigate to Usage, Settings, and Documentation
    Given I am on the dashboard page
    When I click the "Usage" tab
    Then I should be on the usage page
    When I click the "Settings" tab
    Then I should be on the settings page
    When I click the "View Documentation" button
    Then I should be on the documentation page
