

import Keycloak from "keycloak-js";

const keycloak = new Keycloak({
  url: "http://localhost:8080",
  realm: "identityiq",
  clientId: "identityiq-web",
});

export default keycloak;
