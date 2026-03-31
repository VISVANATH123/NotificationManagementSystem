const TOKEN_KEY = 'aura_token';
const USER_KEY = 'aura_user';

export type StoredUser = {
  id: number;
  email: string;
  name: string;
  role: string;
};

export const tokenStorage = {
  getStorage(): Storage | null {
    if (typeof window === 'undefined') {
      return null;
    }
    return window.localStorage;
  },

  getSessionStorage(): Storage | null {
    if (typeof window === 'undefined') {
      return null;
    }
    return window.sessionStorage;
  },

  getToken(): string | null {
    const storage = this.getStorage();
    const session = this.getSessionStorage();
    return storage?.getItem(TOKEN_KEY) || session?.getItem(TOKEN_KEY) || null;
  },

  setToken(token: string): void {
    const storage = this.getStorage();
    const session = this.getSessionStorage();
    storage?.setItem(TOKEN_KEY, token);
    session?.setItem(TOKEN_KEY, token);
  },

  clearToken(): void {
    const storage = this.getStorage();
    const session = this.getSessionStorage();
    storage?.removeItem(TOKEN_KEY);
    session?.removeItem(TOKEN_KEY);
  },

  getUser(): StoredUser | null {
    const storage = this.getStorage();
    const session = this.getSessionStorage();
    const raw = storage?.getItem(USER_KEY) || session?.getItem(USER_KEY);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as StoredUser;
    } catch (error) {
      storage?.removeItem(USER_KEY);
      session?.removeItem(USER_KEY);
      return null;
    }
  },

  setUser(user: StoredUser): void {
    const storage = this.getStorage();
    const session = this.getSessionStorage();
    const serialized = JSON.stringify(user);
    storage?.setItem(USER_KEY, serialized);
    session?.setItem(USER_KEY, serialized);
  },

  clearUser(): void {
    const storage = this.getStorage();
    const session = this.getSessionStorage();
    storage?.removeItem(USER_KEY);
    session?.removeItem(USER_KEY);
  },

  clearAll(): void {
    this.clearToken();
    this.clearUser();
  }
};

