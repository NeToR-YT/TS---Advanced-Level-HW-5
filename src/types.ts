export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'OPTIONS' | 'HEAD';

export type ExtractRouteParams<T extends string> = string extends T
  ? Record<string, string>
  : T extends `${string}:${infer Param}/${infer Rest}`
  ? { [k in Param | keyof ExtractRouteParams<`/${Rest}`>]: string }
  : T extends `${string}:${infer Param}`
  ? { [k in Param]: string }
  : {};

export type MethodsOf<Schema, Path extends keyof Schema> = Extract<keyof Schema[Path], HttpMethod>;

export type PathsWithMethod<Schema, Method extends HttpMethod> = {
  [Path in keyof Schema]: Method extends keyof Schema[Path] ? Path : never;
}[keyof Schema];

export type ResponseOf<Schema, Path extends keyof Schema, Method extends keyof Schema[Path]> = 
  Schema[Path][Method] extends { response: infer R } ? R : unknown;

export type Simplify<T> = { [KeyType in keyof T]: T[KeyType] } & {};

export type RequestConfig<Schema, Path extends keyof Schema, Method extends keyof Schema[Path]> = 
  Simplify<
    (keyof ExtractRouteParams<Path & string> extends never ? { params?: never } : { params: ExtractRouteParams<Path & string> }) &
    (Schema[Path][Method] extends { query: infer Q } ? { query: Q } : { query?: never }) &
    (Schema[Path][Method] extends { body: infer B } ? { body: B } : { body?: never })
  >;
