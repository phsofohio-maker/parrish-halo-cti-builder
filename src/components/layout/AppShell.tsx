"use client";

import React, { useState } from "react";
import { Sidebar } from "./Sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [hipaaMode, setHipaaMode] = useState(false);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <Sidebar hipaaMode={hipaaMode} onHipaaModeChange={setHipaaMode} />

      {/* Main content area — shifts right to account for sidebar */}
      <main className="ml-[260px] transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Pass hipaaMode to children via context or props */}
          <HipaaModeContext.Provider value={hipaaMode}>
            {children}
          </HipaaModeContext.Provider>
        </div>
      </main>
    </div>
  );
}

// Context for HIPAA mode so any module can access it
export const HipaaModeContext = React.createContext(false);

export function useHipaaMode() {
  return React.useContext(HipaaModeContext);
}
