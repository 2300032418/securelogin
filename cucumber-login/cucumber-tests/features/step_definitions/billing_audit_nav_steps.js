const { Given, When, Then } = require('@cucumber/cucumber');
const axios = require('axios');
const assert = require('assert');

let currentPath = '';

// Re-using steps from dashboard_nav_steps.js where possible, adding specific ones here
When('I click the {string} button', async function (buttonName) {
    if (buttonName === 'Audit Logs') {
        const response = await axios.get('http://127.0.0.1:8000/api/security/logs/', {
            headers: { Authorization: `Bearer ${this.token}` }
        });
        this.lastResponse = response;
        this.auditLogsLoaded = true;
    } else if (buttonName === 'Manage Billing') {
        const response = await axios.get('http://127.0.0.1:8000/api/billing/', {
            headers: { Authorization: `Bearer ${this.token}` }
        });
        this.lastResponse = response;
        this.billingLoaded = true;
    } else if (buttonName === 'View Documentation') {
        this.documentationPageLoaded = true;
    }
});

Then('I should be on the audit logs page', function () {
    assert.equal(this.lastResponse.status, 200);
    assert.equal(this.auditLogsLoaded, true);
});

Then('I should be on the billing page', function () {
    assert.equal(this.lastResponse.status, 200);
    assert.equal(this.billingLoaded, true);
    assert(this.lastResponse.data.plan !== undefined);
});
