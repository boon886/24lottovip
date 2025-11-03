// Global type declarations for Nuxt 3
declare global {
  // Console for Node.js
  const console: {
    log(...args: any[]): void;
    error(...args: any[]): void;
    warn(...args: any[]): void;
    info(...args: any[]): void;
    debug(...args: any[]): void;
  };

  // HeadersInit type for fetch API
  type HeadersInit = Record<string, string> | string[][] | Headers;

  // Node.js process
  const process: {
    env: {
      NODE_ENV: string;
      BACKEND_URL?: string;
      [key: string]: string | undefined;
    };
    client?: boolean;
  };

  // Nuxt composables
  function defineNuxtConfig(config: any): any;
  function defineNuxtPlugin(plugin: any): any;
  function defineNuxtRouteMiddleware(middleware: any): any;
  function defineEventHandler<T = any>(handler: (event: H3Event) => T | Promise<T>): (event: H3Event) => T | Promise<T>;
  
  // H3Event type
  interface H3Event {
    method: string;
    node: {
      req: any;
      res: any;
    };
    context?: Record<string, any>;
  }
  
  // Nuxt utilities
  function useRuntimeConfig(): any;
  function useRouter(): any;
  function navigateTo(to: string | any, options?: any): Promise<void>;
  function $fetch<T = any>(url: string, options?: any): Promise<T>;
  namespace $fetch {
    function raw<T = any>(url: string, options?: any): Promise<{ _data: T; status: number; headers: Headers }>;
  }
  function getRequestURL(event: any): URL;
  function getHeaders(event: any): Record<string, string | string[] | undefined>;
  function readBody<T = any>(event: any): Promise<T>;
  function getQuery(event: any): Record<string, string | string[] | undefined>;
  function setHeader(event: any, name: string, value: string): void;
  function createError(options: { statusCode: number; statusMessage?: string; message?: string } | number): any;
  
  // Store
  function useUserStore(): any;
}

export {};
