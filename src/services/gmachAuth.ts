// src/services/gmachAuth.ts

export interface GmachTokens {
    access_token: string;
    refresh_token: string;
    id_token: string;
    expires_in: number;
    refresh_expires_in?: number;
    token_type: string;
    scope?: string;
  }
  
  export interface GmachAuthResult {
    success: boolean;
    tokens?: GmachTokens;
    error?: string;
  }
  
  interface StoredTokens extends GmachTokens {
    stored_at: number;
    expires_at: number;
  }
  
  const GMACH_AUTH_URL = import.meta.env.VITE_GMACH_AUTH_URL;
  const STORAGE_KEY = "gmach_tokens";
  
  class GmachAuthService {
    private static instance: GmachAuthService;
    private popup: Window | null = null;
    private pendingAuth: {
      resolve: (value: GmachAuthResult) => void;
      reject: (reason: Error) => void;
      state: string;
    } | null = null;
  
    private constructor() {
      window.addEventListener("message", this.handleMessage.bind(this));
    }
  
    static getInstance(): GmachAuthService {
      if (!GmachAuthService.instance) {
        GmachAuthService.instance = new GmachAuthService();
      }
      return GmachAuthService.instance;
    }
  
    private handleMessage(event: MessageEvent) {
      // Validate origin
      if (event.origin !== GMACH_AUTH_URL) {
        return;
      }
  
      const { type, payload } = event.data;
  
      // Verify this is the response we're waiting for
      if (!this.pendingAuth) {
        return;
      }
  
      // Validate state for CSRF protection
      if (payload?.state !== this.pendingAuth.state) {
        console.warn("State mismatch - possible CSRF attack");
        return;
      }
  
      if (type === "GMACH_AUTH_SUCCESS" && payload) {
        const tokens: GmachTokens = {
          access_token: payload.access_token,
          refresh_token: payload.refresh_token,
          id_token: payload.id_token,
          expires_in: payload.expires_in,
          refresh_expires_in: payload.refresh_expires_in,
          token_type: payload.token_type || "Bearer",
          scope: payload.scope,
        };
        this.storeTokens(tokens);
        this.pendingAuth.resolve({ success: true, tokens });
      } else if (type === "GMACH_AUTH_ERROR") {
        this.pendingAuth.resolve({ success: false, error: payload?.error || "Authentication failed" });
      }
  
      this.pendingAuth = null;
    }
  
    async signIn(): Promise<GmachAuthResult> {
      return new Promise((resolve, reject) => {
        // Generate random state for CSRF protection
        const state = crypto.randomUUID();
  
        this.pendingAuth = { resolve, reject, state };
  
        // Calculate popup dimensions and position
        const width = 500;
        const height = 650;
        const left = window.screenX + (window.outerWidth - width) / 2;
        const top = window.screenY + (window.outerHeight - height) / 2;
  
        // Build the auth URL with parameters
        const authUrl = new URL(`${GMACH_AUTH_URL}/external-auth`);
        authUrl.searchParams.set("origin", window.location.origin);
        authUrl.searchParams.set("state", state);
  
        // Open popup
        this.popup = window.open(
          authUrl.toString(),
          "gmach-auth",
          `width=${width},height=${height},left=${left},top=${top},menubar=no,toolbar=no,location=no,status=no,scrollbars=yes`
        );
  
        if (!this.popup) {
          this.pendingAuth = null;
          reject(new Error("Popup was blocked. Please allow popups for this site."));
          return;
        }
  
        // Check if popup was closed without completing auth
        const checkClosed = setInterval(() => {
          if (this.popup?.closed) {
            clearInterval(checkClosed);
            if (this.pendingAuth) {
              this.pendingAuth.resolve({ success: false, error: "Authentication cancelled" });
              this.pendingAuth = null;
            }
          }
        }, 500);
  
        // Timeout after 5 minutes
        setTimeout(() => {
          clearInterval(checkClosed);
          if (this.pendingAuth) {
            this.popup?.close();
            this.pendingAuth.resolve({ success: false, error: "Authentication timeout" });
            this.pendingAuth = null;
          }
        }, 5 * 60 * 1000);
      });
    }
  
    private storeTokens(tokens: GmachTokens): void {
      const tokenData: StoredTokens = {
        ...tokens,
        stored_at: Date.now(),
        expires_at: Date.now() + tokens.expires_in * 1000,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tokenData));
    }
  
    getStoredTokens(): StoredTokens | null {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return null;
  
      try {
        const tokens: StoredTokens = JSON.parse(stored);
  
        // Check if tokens are expired (with 30 second buffer)
        if (tokens.expires_at < Date.now() + 30000) {
          this.clearTokens();
          return null;
        }
  
        return tokens;
      } catch {
        this.clearTokens();
        return null;
      }
    }
  
    getAccessToken(): string | null {
      const tokens = this.getStoredTokens();
      return tokens?.access_token || null;
    }
  
    isAuthenticated(): boolean {
      return this.getStoredTokens() !== null;
    }
  
    clearTokens(): void {
      localStorage.removeItem(STORAGE_KEY);
    }
  
    signOut(): void {
      this.clearTokens();
    }
  }
  
  export const gmachAuth = GmachAuthService.getInstance();