# Type-Safe API Client

This is a TypeScript-based type-safe API client generator. It uses advanced type-level programming features (template literal types, recursive conditional types, mapped types) to strictly enforce correct API usage based on a unified schema.

## Features
- **Strictly Typed Paths:** Prevents requesting undefined paths.
- **Method Checking:** Associates valid HTTP methods with each route.
- **Config Validation:** Enforces whether `params`, `query`, or `body` are required, based on the specific endpoint configuration.
- **Auto Response Inference:** Generates correct return types depending on the `path` and `method` requested.
- **URL Building:** Substitutes dynamic route params (`:id`) directly into the final URL string.
- **Query Params Serialization:** Safely builds `?key=value` strings.
- **Middleware Support:** Allows you to attach interceptors that run before requests, after responses, and on error.

## Running the project

```bash
# Install dependencies
npm install

# Compile the TypeScript files
npm run build

# Run the demo code
npm run demo

# Verify the types (this will check type-tests.ts)
npm run test:types
```

## Structure
- `src/types.ts`: Core type magic (`ExtractRouteParams`, `RequestConfig`, etc.)
- `src/api-schema.ts`: A sample API schema that the client consumes.
- `src/api-client.ts`: The generic `ApiClient` and runtime logic.
- `src/demo.ts`: Demonstration of successful queries.
- `src/type-tests.ts`: Demonstration of expected type failures using `@ts-expect-error`.
