declare namespace Deno {
  namespace env {
    function get(key: string): string | undefined;
    function set(key: string, value: string): void;
  }
  namespace console {
    function log(...args: unknown[]): void;
    function error(...args: unknown[]): void;
  }
}

declare const Deno: typeof Deno;

declare module "https://deno.land/std@0.168.0/http/server.ts" {
  export interface ServeHandler {
    (req: Request): Response | Promise<Response>;
  }
  export function serve(handler: ServeHandler): void;
}

