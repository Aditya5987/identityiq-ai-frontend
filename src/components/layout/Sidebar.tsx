
import {
  LayoutDashboard,
  Cloud,
  ShieldAlert,
  Network,
  Workflow,
  Bot,
  Settings,
  ShieldCheck,
  Users,
  ChevronDown,
} from "lucide-react";

export type PageName =
  | "Dashboard"
  | "Identities"
  | "Integrations"
  | "Cloud Accounts"
  | "Security Findings"
  | "Graph Explorer"
  | "MCP Tools"
  | "AI Assistant";

interface SidebarProps {
  activePage: PageName;
  onNavigate: (page: PageName) => void;
}

const navigation = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Cloud Accounts", icon: Cloud },
  { label: "Integrations", icon: Settings },
  { label: "Security Findings", icon: ShieldAlert },
  { label: "Identities", icon: Users },
  { label: "Graph Explorer", icon: Network },
  { label: "MCP Tools", icon: Workflow },
  { label: "AI Assistant", icon: Bot },
] as const;

export default function Sidebar({
  activePage,
  onNavigate,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <ShieldCheck size={25} />
        </div>

        <div>
          <h2>IdentityIQ</h2>
          <span>AI SECURITY PLATFORM</span>
        </div>
      </div>

      <div className="nav-section">
        <p className="nav-heading">WORKSPACE</p>

        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className={`nav-item ${
                activePage === item.label ? "active" : ""
              }`}
              onClick={() => onNavigate(item.label)}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  onNavigate(item.label);
                }
              }}
            >
              <Icon size={19} />
              <span>{item.label}</span>
            </div>
          );
        })}
      </div>

      <div className="sidebar-bottom">
        <div className="profile">
          <div className="avatar">A</div>

          <div>
            <strong>Administrator</strong>
            <span>Organization Admin</span>
          </div>

          <ChevronDown size={16} />
        </div>
      </div>
    </aside>
  );
}
