"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_client_1 = require("./api-client");
const client = (0, api_client_1.createApiClient)();
async function tests() {
    // === Valid paths ===
    client.request("/users", "GET", {
        query: {
            page: 1,
        },
    });
    client.request("/users", "POST", {
        body: {
            name: "John",
            email: "john@example.com",
        },
    });
    client.request("/users/:id", "GET", {
        params: {
            id: "1",
        },
    });
    client.request("/users/:id", "PATCH", {
        params: {
            id: "1",
        },
        body: {
            name: "Johnny",
        },
    });
    client.request("/users/:id", "DELETE", {
        params: {
            id: "1",
        },
    });
    // === Invalid Paths & Methods ===
    // @ts-expect-error
    client.request("/unknown", "GET", {});
    // @ts-expect-error
    client.request("/users", "DELETE", {});
    // === Invalid configs (missing required fields) ===
    // @ts-expect-error
    client.request("/users", "POST", {});
    // @ts-expect-error
    client.request("/users/:id", "GET", {});
    // @ts-expect-error
    client.request("/users/:id", "GET", { params: {} });
    // === Invalid configs (extra/wrong fields) ===
    // @ts-expect-error
    client.request("/users", "GET", { body: { name: "John" } });
    // @ts-expect-error
    client.request("/users/:id", "GET", { params: { id: "1" }, query: { page: 1 } });
    // @ts-expect-error
    client.request("/users/:id", "GET", { params: { userId: "123" } });
}
