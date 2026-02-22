const { Given, Then } = require("@cucumber/cucumber");
const axios = require("axios");
const assert = require("assert");

let lastResponse;
const API_URL = "http://127.0.0.1:8000/api/auth";

const generateRandomString = (length) => {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
};

Given("I send register request with password length {int}", async function (length) {
    const password = "a".repeat(Math.max(0, length - 1)) + "!";
    const username = "user_" + generateRandomString(8);
    const email = username + "@example.com";

    try {
        lastResponse = await axios.post(`${API_URL}/register/`, {
            username: username,
            email: email,
            password: password
        });
    } catch (error) {
        lastResponse = error.response;
        if (lastResponse) {
            console.log(`DEBUG: Register fail for len ${length}:`, lastResponse.data);
        }
    }
});

Given("I send register request with username {string}", async function (baseUsername) {
    // If baseUsername is "ab" or "abc", use the exact length
    const username = generateRandomString(baseUsername.length);
    const email = username + "@example.com";
    const password = "Password@123";
    try {
        lastResponse = await axios.post(`${API_URL}/register/`, {
            username: username,
            email: email,
            password: password
        });
    } catch (error) {
        lastResponse = error.response;
        if (lastResponse) {
            console.log(`DEBUG: Register fail for username ${username}:`, lastResponse.data);
        }
    }
});

Given("I send register request with simple password {string}", async function (password) {
    const username = "user_" + generateRandomString(8);
    const email = username + "@example.com";
    try {
        lastResponse = await axios.post(`${API_URL}/register/`, {
            username: username,
            email: email,
            password: password
        });
    } catch (error) {
        lastResponse = error.response;
    }
});

Given("I send register request with complex password {string}", async function (password) {
    const username = "user_" + generateRandomString(8);
    const email = username + "@example.com";
    try {
        lastResponse = await axios.post(`${API_URL}/register/`, {
            username: username,
            email: email,
            password: password
        });
    } catch (error) {
        lastResponse = error.response;
    }
});

Given("I fail login 5 times for user {string}", async function (baseUsername) {
    const username = baseUsername + "_" + generateRandomString(6);
    this.attackerUsername = username;
    for (let i = 0; i < 5; i++) {
        try {
            await axios.post(`${API_URL}/login/`, {
                username: username,
                password: "wrongpassword"
            });
        } catch (error) {
            // expected failure
        }
    }
});

Then("the next login attempt for {string} should be locked out with status {int}", async function (baseUsername, statusCode) {
    const username = this.attackerUsername;
    try {
        lastResponse = await axios.post(`${API_URL}/login/`, {
            username: username,
            password: "anypassword"
        });
    } catch (error) {
        lastResponse = error.response;
    }
    assert.strictEqual(lastResponse.status, statusCode);
});

Then("the response status should be {int}", function (statusCode) {
    if (!lastResponse) {
        assert.fail("No response received from server");
    }
    assert.strictEqual(lastResponse.status, statusCode);
});
