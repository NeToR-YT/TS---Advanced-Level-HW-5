"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_client_1 = require("./api-client");
async function main() {
    const client = (0, api_client_1.createApiClient)();
    // Add some middleware for demonstration
    client.use({
        beforeRequest: (ctx) => {
            console.log(`[Middleware] Before request: ${ctx.method} ${ctx.path}`);
        },
        afterResponse: (ctx, res) => {
            console.log(`[Middleware] After response: ${ctx.method} ${ctx.path} ->`, res);
        },
        onError: (ctx, err) => {
            console.error(`[Middleware] Error on ${ctx.method} ${ctx.path}:`, err);
        }
    });
    console.log("=== Demo starting ===\n");
    // 1. GET request with query
    const users = await client.request("/users", "GET", {
        query: {
            page: 1,
            limit: 10
        }
    });
    console.log("Users response:", users);
    console.log("Type of users is correctly inferred as {id: number, name: string, email: string}[]\n");
    // 2. GET request with params
    const user = await client.request("/users/:id", "GET", {
        params: {
            id: "123"
        }
    });
    console.log("Single user response:", user);
    console.log("Type of user is correctly inferred as {id: number, name: string, email: string}\n");
    // 3. POST request with body
    const createdUser = await client.request("/users", "POST", {
        body: {
            name: "John Doe",
            email: "john@example.com"
        }
    });
    console.log("Created user response:", createdUser);
    console.log("\n=== Demo finished ===");
}
main().catch(console.error);
