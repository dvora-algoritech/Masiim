// src/pages/LoginPage.tsx
import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useGmachAuth } from "../contexts/GmachAuthContext";
import { GmachLoginButton } from "../components/GmachLoginButton";

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { error, isAuthenticated } = useGmachAuth();
  
  const from = (location.state as { from?: Location })?.from?.pathname || "/dashboard";

  React.useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      background: "linear-gradient(135deg, #1e3a5f 0%, #172554 100%)",
      padding: "20px",
    }}>
      <div style={{
        backgroundColor: "white",
        padding: "40px",
        borderRadius: "16px",
        boxShadow: "0 10px 40px rgba(0,0,0,0.2)",
        textAlign: "center",
        maxWidth: "400px",
        width: "100%",
      }}>
        <h1 style={{ 
          fontSize: "28px", 
          marginBottom: "8px",
          color: "#172554",
        }}>
          ברוכים הבאים למסיים
        </h1>
        <p style={{ 
          color: "#6b7280", 
          marginBottom: "32px",
          fontSize: "16px",
        }}>
          אנא התחבר באמצעות חשבון הגמ"ח שלך
        </p>

        <GmachLoginButton
          onSuccess={() => navigate(from, { replace: true })}
          onError={(err) => console.error("Login error:", err)}
        />

        {error && (
          <div style={{
            marginTop: "16px",
            padding: "12px",
            backgroundColor: "#fef2f2",
            border: "1px solid #fecaca",
            borderRadius: "8px",
            color: "#dc2626",
            fontSize: "14px",
          }}>
            {error}
          </div>
        )}
      </div>
    </div>
  );
};