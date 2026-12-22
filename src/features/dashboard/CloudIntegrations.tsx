

import { Cloud } from "lucide-react";

export default function CloudIntegrations() {
  return (
    <div className="cloud-status">
      <div className="cloud-status-title">
        <Cloud size={20} />
        <strong>Cloud Integrations</strong>
      </div>

      <div className="cloud-provider">
        <span className="provider-indicator azure" />
        Microsoft Entra ID
        <span className="connected">Connected</span>
      </div>

      <div className="cloud-provider">
        <span className="provider-indicator gcp" />
        Google Cloud
        <span className="connected">Connected</span>
      </div>

      <div className="cloud-provider">
        <span className="provider-indicator aws" />
        AWS
        <span className="pending">Planned</span>
      </div>
    </div>
  );
}
