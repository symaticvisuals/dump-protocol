export class CookieUtils {
  static set(name: string, value: string, days = 30): void {
    const expires = new Date();
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Lax`;
  }

  static get(name: string): string | null {
    if (typeof document === 'undefined') return null;
    
    const nameEQ = name + "=";
    const ca = document.cookie.split(';');
    
    for (let i = 0; i < ca.length; i++) {
      let c = ca[i];
      while (c.charAt(0) === ' ') c = c.substring(1, c.length);
      if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
  }

  static setJSON<T>(name: string, value: T, days = 30): void {
    try {
      const jsonString = JSON.stringify(value);
      this.set(name, jsonString, days);
    } catch (error) {
      console.error('Failed to set JSON cookie:', error);
    }
  }

  static getJSON<T>(name: string, defaultValue: T): T {
    try {
      const cookieValue = this.get(name);
      if (!cookieValue) return defaultValue;
      return JSON.parse(cookieValue) as T;
    } catch (error) {
      console.error('Failed to parse JSON cookie:', error);
      return defaultValue;
    }
  }

  static remove(name: string): void {
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
  }
}