
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import keycloak from "./auth/keycloak";
import "./index.css";
import AuthGate from "./auth/AuthGate";
import agentApi from "./api/agentApi";


async function bootstrap() {
  try {

  
    await keycloak.init({
      onLoad: "check-sso",
      pkceMethod: "S256",
      checkLoginIframe: false,
    });

    console.log("Keycloak SDK status:", {
  authenticated: keycloak.authenticated,
  hasToken: Boolean(keycloak.token),
  tokenLength: keycloak.token?.length ?? 0,
});


if (import.meta.env.DEV) {
  Object.assign(window, {
    testIdentityIQAgent: async () => {
      try {
        const response = await agentApi.post("/api/agent/chat", {
          message:
            "Retrieve my Microsoft Entra ID users and tell me how many users were found.",
        });

        console.log("IdentityIQ Agent response:", response.data);

        return response.data;
      } catch (error) {
        console.error("IdentityIQ Agent test failed:", error);
        throw error;
      }
    },
  });
}

if (keycloak.token) {
  const [header, payload] = keycloak.token.split(".");

  const decode = (value: string) => {
    const base64 = value
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    return JSON.parse(
      atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="))
    );
  };

  const h = decode(header);
  const p = decode(payload);

  console.log("Live Keycloak token metadata:", {
    algorithm: h.alg,
    issuer: p.iss,
    audience: p.aud,
    subject: p.sub,
    expiresAt: new Date(p.exp * 1000).toISOString(),
    isExpired: p.exp * 1000 < Date.now(),
  });
}

if (keycloak.token) {
  try {
    const response = await fetch("http://localhost:5000/api/auth/me", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${keycloak.token}`,
      },
    });

    const data = await response.json();

    console.log("IdentityIQ backend authentication test:", {
      status: response.status,
      success: response.ok,
      response: data,
    });
  } catch (error) {
    console.error("Backend authentication test failed:", error);
  }
}

if (keycloak.token) {
  try {
    const response = await fetch(
      "http://localhost:5000/api/discovery/entra/users",
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${keycloak.token}`,
        },
      }
    );

    const data = await response.json();

    console.log("Entra organization authorization test:", {
      status: response.status,
      response: data,
    });
  } catch (error) {
    console.error("Entra API test failed:", error);
  }
}

    ReactDOM.createRoot(
      document.getElementById("root")!
    ).render(
      <React.StrictMode>
        <AuthGate>
          <App />
        </AuthGate>
      </React.StrictMode>
    );
  } catch (error) {
    console.error("Keycloak initialization failed:", error);

    document.getElementById("root")!.innerHTML =
      "Authentication service unavailable. Please refresh.";
  }
}

bootstrap();
