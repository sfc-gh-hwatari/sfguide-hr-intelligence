// Sample build stand-in for "next/headers": cookies() reads the sample cookie jar.
import { readCookies, writeCookie, type CookieOptions } from "../cookies";

export async function cookies() {
  return {
    get(name: string) {
      const value = readCookies().get(name);
      return value === undefined ? undefined : { name, value };
    },
    getAll() {
      return [...readCookies()].map(([name, value]) => ({ name, value }));
    },
    has(name: string) {
      return readCookies().has(name);
    },
    set(name: string, value: string, options?: CookieOptions) {
      writeCookie(name, value, options);
    },
    delete(name: string) {
      writeCookie(name, "", { maxAge: 0 });
    },
  };
}

export async function headers() {
  return new Headers();
}
