import { MethodsOf, RequestConfig, ResponseOf } from "./types";

export interface MiddlewareContext {
  path: string;
  method: string;
  config: any;
}

export interface Middleware {
  beforeRequest?: (ctx: MiddlewareContext) => void | Promise<void>;
  afterResponse?: (ctx: MiddlewareContext, response: any) => void | Promise<void>;
  onError?: (ctx: MiddlewareContext, error: any) => void | Promise<void>;
}

export class ApiClient<TSchema> {
  private middlewares: Middleware[] = [];

  use(middleware: Middleware) {
    this.middlewares.push(middleware);
  }

  async request<
    Path extends keyof TSchema & string,
    Method extends MethodsOf<TSchema, Path>
  >(
    path: Path,
    method: Method,
    config: RequestConfig<TSchema, Path, Method>
  ): Promise<ResponseOf<TSchema, Path, Method>> {
    
    const anyConfig: any = config || {};
    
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

    const ctx: MiddlewareContext = { path, method: method as string, config: anyConfig };

    try {
      for (const mw of this.middlewares) {
        if (mw.beforeRequest) await mw.beforeRequest(ctx);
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
        if (mw.afterResponse) await mw.afterResponse(ctx, response);
      }

      return response as ResponseOf<TSchema, Path, Method>;
    } catch (err) {
      for (const mw of this.middlewares) {
        if (mw.onError) await mw.onError(ctx, err);
      }
      throw err;
    }
  }

  private buildUrl(path: string, params?: Record<string, string>): string {
    if (!params) return path;
    return path.replace(/:([a-zA-Z]+)/g, (_, key) => {
      if (params[key] !== undefined) {
        return encodeURIComponent(String(params[key]));
      }
      return `:${key}`;
    });
  }

  private buildQuery(query?: Record<string, any>): string {
    if (!query) return "";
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
  private async mockFetch(path: string, method: string, config: any): Promise<any> {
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

export function createApiClient<TSchema>() {
  return new ApiClient<TSchema>();
}
