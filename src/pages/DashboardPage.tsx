// src/pages/DashboardPage.tsx
import React, { useState } from "react";
import { useGmachAuth } from "../contexts/GmachAuthContext";
import { gmachApiService } from "../services/gmachApi";

interface ApiTestResult {
  endpoint: string;
  status: "idle" | "loading" | "success" | "error";
  data?: unknown;
  error?: string;
}

export const DashboardPage: React.FC = () => {
  const { signOut, tokens } = useGmachAuth();
  const [testResults, setTestResults] = useState<Record<string, ApiTestResult>>({});

  const updateResult = (endpoint: string, result: Partial<ApiTestResult>) => {
    setTestResults(prev => ({
      ...prev,
      [endpoint]: { ...prev[endpoint], endpoint, ...result } as ApiTestResult,
    }));
  };

  const testEndpoint = async (
    name: string,
    endpoint: string,
    apiCall: () => Promise<unknown>
  ) => {
    updateResult(endpoint, { status: "loading" });
    try {
      const data = await apiCall();
      updateResult(endpoint, { status: "success", data });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      updateResult(endpoint, { status: "error", error: errorMessage });
    }
  };

  const apiTests = [
    { name: "פרופיל משתמש", endpoint: "/users/me", call: gmachApiService.getMyUser },
    { name: "הלוואות", endpoint: "/loans", call: gmachApiService.getLoans },
    { name: "פיקדונות", endpoint: "/deposits", call: gmachApiService.getDeposits },
    { name: "תרומות", endpoint: "/donations", call: gmachApiService.getDonations },
    { name: "ערבויות", endpoint: "/guarantees", call: gmachApiService.getGuarantees },
    { name: "פניות", endpoint: "/inquiries", call: gmachApiService.getInquiries },
  ];

  const testAllEndpoints = async () => {
    for (const test of apiTests) {
      await testEndpoint(test.name, test.endpoint, test.call);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      backgroundColor: "#f3f4f6",
      direction: "rtl",
    }}>
      {/* Header */}
      <header style={{
        backgroundColor: "#172554",
        color: "white",
        padding: "16px 24px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}>
        <h1 style={{ margin: 0, fontSize: "20px" }}>מסיים - בדיקת חיבור לגמ"ח</h1>
        <button
          onClick={signOut}
          style={{
            padding: "8px 16px",
            backgroundColor: "#dc2626",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          התנתק
        </button>
      </header>

      <main style={{ padding: "24px", maxWidth: "1200px", margin: "0 auto" }}>
        {/* Token Info Card */}
        <div style={{
          backgroundColor: "white",
          borderRadius: "12px",
          padding: "24px",
          marginBottom: "24px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
        }}>
          <h2 style={{ marginTop: 0, color: "#172554" }}>🔑 פרטי אימות</h2>
          <div style={{
            backgroundColor: "#f0fdf4",
            padding: "12px",
            borderRadius: "8px",
            border: "1px solid #86efac",
          }}>
            <p style={{ margin: "4px 0" }}>
              <strong>סטטוס:</strong>
              <span style={{ color: "#16a34a", marginRight: "8px" }}>✓ מחובר</span>
            </p>
            <p style={{ margin: "4px 0" }}>
              <strong>סוג טוקן:</strong> {tokens?.token_type || "Bearer"}
            </p>
            <p style={{ margin: "4px 0" }}>
              <strong>תוקף:</strong> {tokens?.expires_in ? `${Math.floor(tokens.expires_in / 60)} דקות` : "N/A"}
            </p>
          </div>

          <details style={{ marginTop: "16px" }}>
            <summary style={{ cursor: "pointer", color: "#6b7280" }}>
              הצג Access Token (לדיבאג)
            </summary>
            <pre style={{
              backgroundColor: "#1f2937",
              color: "#10b981",
              padding: "12px",
              borderRadius: "8px",
              overflow: "auto",
              fontSize: "12px",
              marginTop: "8px",
            }}>
              {tokens?.access_token?.substring(0, 50)}...
            </pre>
          </details>
        </div>

        {/* API Tests Card */}
        <div style={{
          backgroundColor: "white",
          borderRadius: "12px",
          padding: "24px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
        }}>
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
          }}>
            <h2 style={{ margin: 0, color: "#172554" }}>🧪 בדיקת API של גמ"ח</h2>
            <button
              onClick={testAllEndpoints}
              style={{
                padding: "10px 20px",
                backgroundColor: "#172554",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
            >
              בדוק את כל ה-APIs
            </button>
          </div>

          <div style={{ display: "grid", gap: "12px" }}>
            {apiTests.map((test) => {
              const result = testResults[test.endpoint];
              return (
                <div
                  key={test.endpoint}
                  style={{
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    padding: "16px",
                    backgroundColor: result?.status === "success" ? "#f0fdf4"
                      : result?.status === "error" ? "#fef2f2"
                        : "#ffffff",
                  }}
                >
                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                  }}>
                    <div>
                      <strong>{test.name}</strong>
                      <code style={{
                        marginRight: "8px",
                        backgroundColor: "#e5e7eb",
                        padding: "2px 6px",
                        borderRadius: "4px",
                        fontSize: "12px",
                      }}>
                        {test.endpoint}
                      </code>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      {result?.status === "loading" && <span>⏳</span>}
                      {result?.status === "success" && <span style={{ color: "#16a34a" }}>✓</span>}
                      {result?.status === "error" && <span style={{ color: "#dc2626" }}>✗</span>}
                      <button
                        onClick={() => testEndpoint(test.name, test.endpoint, test.call)}
                        disabled={result?.status === "loading"}
                        style={{
                          padding: "6px 12px",
                          backgroundColor: "#3b82f6",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          cursor: result?.status === "loading" ? "not-allowed" : "pointer",
                          fontSize: "12px",
                        }}
                      >
                        בדוק
                      </button>
                    </div>
                  </div>

                  {result?.status === "success" && result.data != null && (
                    <details style={{ marginTop: "12px" }}>
                      <summary style={{ cursor: "pointer", color: "#16a34a" }}>
                        הצג תוצאה
                      </summary>
                      <pre style={{
                        backgroundColor: "#1f2937",
                        color: "#10b981",
                        padding: "12px",
                        borderRadius: "8px",
                        overflow: "auto",
                        fontSize: "12px",
                        marginTop: "8px",
                        maxHeight: "200px",
                      }}>
                        {JSON.stringify(result.data, null, 2)}
                      </pre>
                    </details>
                  )}

                  {result?.status === "error" && (
                    <div style={{
                      marginTop: "8px",
                      color: "#dc2626",
                      fontSize: "14px",
                    }}>
                      שגיאה: {result.error}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
};