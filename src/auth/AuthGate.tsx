

import type { ReactNode } from "react";
import keycloak from "./keycloak";

interface AuthGateProps {
  children: ReactNode;
}

function AuthGate({ children }: AuthGateProps) {
  if (!keycloak.authenticated) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f5f6fa",
        }}
      >
        <div
          style={{
            background: "#ffffff",
            padding: "40px",
            borderRadius: "14px",
            width: "360px",
            textAlign: "center",
            boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
          }}
        >
          <h1>IdentityIQ AI</h1>
          <p>Multi-Cloud Identity Security Platform</p>

          <button
            onClick={() =>
              keycloak.login({
                redirectUri: window.location.origin,
              })
            }
            style={{
              width: "100%",
              padding: "13px",
              marginTop: "20px",
              background: "#5366dc",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "14px",
            }}
          >
            Sign in
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div
        style={{
          position: "fixed",
          top: 12,
          right: 20,
          zIndex: 1000,
        }}
      >
        <button onClick={() => keycloak.logout()}>
          Logout
        </button>
      </div>

      {children}
    </>
  );
}

export default AuthGate;
