

import { Search, Bell, Menu } from "lucide-react";

import type { PageName } from "./Sidebar";

interface TopbarProps {
  activePage: PageName;
}

export default function Topbar({ activePage }: TopbarProps) {
  return (
    <header className="topbar">
      <div className="mobile-menu">
        <Menu size={22} />
      </div>

      <div className="breadcrumb">
        Workspace <span>/</span> {activePage}
      </div>

      <div className="topbar-actions">
        <div className="search-box">
          <Search size={17} />
          <input placeholder="Search anything..." />
        </div>

        <button className="icon-button">
          <Bell size={19} />
        </button>

        <div className="environment">
          <span className="status-dot" />
          Development
        </div>
      </div>
    </header>
  );
}
