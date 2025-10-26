// Global type declarations for Nuxt 3
declare global {
  // Node.js process
  const process: {
    env: {
      NODE_ENV: string;
      [key: string]: string | undefined;
    };
  };

  // Nuxt composables
  function defineNuxtConfig(config: any): any;
  function defineNuxtPlugin(plugin: any): any;
  function defineNuxtRouteMiddleware(middleware: any): any;
  function defineEventHandler(handler: any): any;
  
  // Nuxt utilities
  function useRuntimeConfig(): any;
  function useRouter(): any;
  function navigateTo(to: string | any, options?: any): Promise<void>;
  function $fetch(url: string, options?: any): Promise<any>;
  function getRequestURL(event: any): URL;
  function getHeaders(event: any): any;
  function readBody(event: any): Promise<any>;
  function getQuery(event: any): any;
  function setHeader(event: any, name: string, value: string): void;
  function createError(statusCode: number, message?: string): any;
  
  // Store
  function useUserStore(): any;
}

export {};
