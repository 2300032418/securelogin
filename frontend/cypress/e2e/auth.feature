Feature: Secure Login UI

  Scenario: Signup fails when password is 7 characters
    Given I open the signup page
    When I signup with password "1234567"
    Then I should see an error message

  Scenario: Signup succeeds when password is 8 characters and complex
    Given I open the signup page
    When I signup with username "user8" and password "1234567@"
    Then I should see success message "Registered Successfully!"

  Scenario: Signup fails when password is 8 characters but simple
    Given I open the signup page
    When I signup with username "userS" and password "12345678"
    Then I should see an error message

  Scenario: Signup succeeds when username is 3 characters
    Given I open the signup page
    When I signup with username "abc" and password "1234567@"
    Then I should see success message "Registered Successfully!"

  Scenario: Signup fails when username is 2 characters
    Given I open the signup page
    When I signup with username "ab" and password "1234567@"
    Then I should see an error message
