// src/contexts/GmachAuthContext.tsx
import React, { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { gmachAuth, type GmachTokens } from "../services/gmachAuth";

interface GmachAuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  tokens: GmachTokens | null;
  signIn: () => Promise<boolean>;
  signOut: () => void;
  error: string | null;
}

const GmachAuthContext = createContext<GmachAuthContextType | undefined>(undefined);

interface GmachAuthProviderProps {
  children: ReactNode;
}

export const GmachAuthProvider: React.FC<GmachAuthProviderProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [tokens, setTokens] = useState<GmachTokens | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Check for existing session on mount
  useEffect(() => {
    const storedTokens = gmachAuth.getStoredTokens();
    if (storedTokens) {
      setTokens(storedTokens);
      setIsAuthenticated(true);
    }
    setIsLoading(false);
  }, []);

  // Listen for auth expiration
  useEffect(() => {
    const handleAuthExpired = () => {
      setTokens(null);
      setIsAuthenticated(false);
      setError("Session expired. Please sign in again.");
    };

    window.addEventListener("gmach-auth-expired", handleAuthExpired);
    return () => window.removeEventListener("gmach-auth-expired", handleAuthExpired);
  }, []);

  const signIn = useCallback(async (): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await gmachAuth.signIn();

      if (result.success && result.tokens) {
        setTokens(result.tokens);
        setIsAuthenticated(true);
        return true;
      } else {
        setError(result.error || "Authentication failed");
        return false;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Authentication failed";
      setError(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const signOut = useCallback(() => {
    gmachAuth.signOut();
    setTokens(null);
    setIsAuthenticated(false);
    setError(null);
  }, []);

  return (
    <GmachAuthContext.Provider
      value={{
        isAuthenticated,
        isLoading,
        tokens,
        signIn,
        signOut,
        error,
      }}
    >
      {children}
    </GmachAuthContext.Provider>
  );
};

export const useGmachAuth = (): GmachAuthContextType => {
  const context = useContext(GmachAuthContext);
  if (!context) {
    throw new Error("useGmachAuth must be used within a GmachAuthProvider");
  }
  return context;
};