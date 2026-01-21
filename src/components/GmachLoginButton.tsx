// src/components/GmachLoginButton.tsx
import React from "react";
import { useGmachAuth } from "../contexts/GmachAuthContext";

interface GmachLoginButtonProps {
  className?: string;
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

export const GmachLoginButton: React.FC<GmachLoginButtonProps> = ({
  className,
  onSuccess,
  onError,
}) => {
  const { signIn, isLoading, error } = useGmachAuth();

  const handleClick = async () => {
    const success = await signIn();
    if (success) {
      onSuccess?.();
    } else if (error) {
      onError?.(error);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={isLoading}
      className={className || "gmach-login-btn"}
      style={{
        padding: "12px 24px",
        fontSize: "16px",
        fontWeight: "bold",
        backgroundColor: isLoading ? "#6b7280" : "#172554",
        color: "white",
        border: "none",
        borderRadius: "8px",
        cursor: isLoading ? "not-allowed" : "pointer",
        display: "flex",
        alignItems: "center",
        gap: "8px",
        transition: "background-color 0.2s",
      }}
    >
      {isLoading ? (
        <>
          <span className="spinner" style={{
            width: "16px",
            height: "16px",
            border: "2px solid #ffffff40",
            borderTopColor: "#ffffff",
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
          }} />
          מתחבר...
        </>
      ) : (
        <>
          🔐 התחבר באמצעות גמ"ח
        </>
      )}
    </button>
  );
};