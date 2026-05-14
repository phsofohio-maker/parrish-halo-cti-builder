"use client";

import { ModuleStub } from "@/components/ui";
import { TrendingUp } from "lucide-react";

export default function QAPIDashboardPage() {
  return (
    <ModuleStub
      moduleName="QAPI Dashboard"
      phase={4}
      description="Quality metrics, trends, PIP tracking"
      icon={<TrendingUp size={28} />}
    />
  );
}
