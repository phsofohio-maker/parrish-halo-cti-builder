"use client";

import { ModuleStub } from "@/components/ui";
import { PenTool } from "lucide-react";

export default function CTIBuilderPage() {
  return (
    <ModuleStub
      moduleName="CTI Builder"
      phase={2}
      description="AI-assisted CTI narrative generation per LCD category"
      icon={<PenTool size={28} />}
    />
  );
}
