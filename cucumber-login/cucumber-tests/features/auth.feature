Feature: Secure Login API

  Scenario: Password below 8 characters should fail
    Given I send register request with password length 7
    Then the response status should be 400

  Scenario: Password with 8 characters should pass
    Given I send register request with password length 8
    Then the response status should be 201

  Scenario: Password with 64 characters should pass
    Given I send register request with password length 64
    Then the response status should be 201

  Scenario: Password with 65 characters should fail
    Given I send register request with password length 65
    Then the response status should be 400

  Scenario: Username below 3 characters should fail
    Given I send register request with username "ab"
    Then the response status should be 400

  Scenario: Username with 3 characters should pass
    Given I send register request with username "abc"
    Then the response status should be 201

  Scenario: Password without special character should fail
    Given I send register request with simple password "password123"
    Then the response status should be 400

  Scenario: Password with special character should pass
    Given I send register request with complex password "password@123"
    Then the response status should be 201

  Scenario: Login lockout after 5 failed attempts
    Given I fail login 5 times for user "attacker"
    Then the next login attempt for "attacker" should be locked out with status 429
