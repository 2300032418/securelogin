const axios = require('axios');

const api = axios.create({
    baseURL: 'http://127.0.0.1:8000/api/',
});

async function test() {
    try {
        const res = await api.post("auth/login/", {
            username: "Raghu",
            password: "wrongpassword"
        });
        console.log("SUCCESS:", res.data);
    } catch (err) {
        if (err.response) {
            console.log("DATA ERROR:", err.response.data?.error);
            console.log("FULL DATA:", JSON.stringify(err.response.data));
            console.log("STATUS:", err.response.status);
        } else if (err.request) {
            console.log("NO RESPONSE:", err.message);
        } else {
            console.log("OTHER ERROR:", err.message);
        }
    }
}

test();
