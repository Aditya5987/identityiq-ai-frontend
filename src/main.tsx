
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import keycloak from "./auth/keycloak";
import "./index.css";
import AuthGate from "./auth/AuthGate";


async function bootstrap() {
  try {

  
    await keycloak.init({
      onLoad: "check-sso",
      pkceMethod: "S256",
      checkLoginIframe: false,
    });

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
