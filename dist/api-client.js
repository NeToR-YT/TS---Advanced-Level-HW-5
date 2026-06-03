"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiClient = void 0;
exports.createApiClient = createApiClient;
class ApiClient {
    middlewares = [];
    use(middleware) {
        this.middlewares.push(middleware);
    }
    async request(path, method, config) {
        const anyConfig = config || {};
        // Runtime validation
        if (path.includes(':')) {
            if (!anyConfig.params) {
                throw new Error(`Missing params for path ${path}`);
            }
            const paramMatches = path.match(/:[a-zA-Z]+/g) || [];
            for (const match of paramMatches) {
                const paramName = match.substring(1);
                if (!(paramName in anyConfig.params)) {
                    throw new Error(`Missing param '${paramName}' in path ${path}`);
                }
            }
        }
        const ctx = { path, method: method, config: anyConfig };
        try {
            for (const mw of this.middlewares) {
                if (mw.beforeRequest)
                    await mw.beforeRequest(ctx);
            }
            const url = this.buildUrl(path, anyConfig.params);
            const queryString = this.buildQuery(anyConfig.query);
            const fullUrl = url + queryString;
            console.log(`[ApiClient] ${method} ${fullUrl}`);
            if (anyConfig.body) {
                console.log(`[ApiClient] Body:`, anyConfig.body);
            }
            // Simulate a network request
            const response = await this.mockFetch(path, method, anyConfig);
            for (const mw of this.middlewares) {
                if (mw.afterResponse)
                    await mw.afterResponse(ctx, response);
            }
            return response;
        }
        catch (err) {
            for (const mw of this.middlewares) {
                if (mw.onError)
                    await mw.onError(ctx, err);
            }
            throw err;
        }
    }
    buildUrl(path, params) {
        if (!params)
            return path;
        return path.replace(/:([a-zA-Z]+)/g, (_, key) => {
            if (params[key] !== undefined) {
                return encodeURIComponent(String(params[key]));
            }
            return `:${key}`;
        });
    }
    buildQuery(query) {
        if (!query)
            return "";
        const params = new URLSearchParams();
        for (const [key, value] of Object.entries(query)) {
            if (value !== undefined && value !== null) {
                params.append(key, String(value));
            }
        }
        const str = params.toString();
        return str ? `?${str}` : "";
    }
    // Mock implementation returning dummy data based on schema structure
    async mockFetch(path, method, config) {
        if (path === "/users" && method === "GET") {
            return [{ id: 1, name: "Alice", email: "alice@example.com" }];
        }
        if (path === "/users" && method === "POST") {
            return { id: 2, name: config.body?.name || "Bob", email: config.body?.email || "bob@example.com" };
        }
        if (path.startsWith("/users/") && method === "GET") {
            return { id: Number(config.params?.id) || 1, name: "User", email: "user@example.com" };
        }
        if (path.startsWith("/users/") && method === "PATCH") {
            return { id: Number(config.params?.id) || 1, name: config.body?.name || "Updated", email: config.body?.email || "updated@example.com" };
        }
        if (path.startsWith("/users/") && method === "DELETE") {
            return { success: true };
        }
        return {};
    }
}
exports.ApiClient = ApiClient;
function createApiClient() {
    return new ApiClient();
}
