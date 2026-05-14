"use client";

import { ModuleStub } from "@/components/ui";
import { BookOpenCheck } from "lucide-react";

export default function NarrativeAnalyzerPage() {
  return (
    <ModuleStub
      moduleName="Narrative Analyzer"
      phase={2}
      description="Cross-document consistency, contradiction detection"
      icon={<BookOpenCheck size={28} />}
    />
  );
}
