"use client";

import { ModuleStub } from "@/components/ui";
import { GraduationCap } from "lucide-react";

export default function StaffTrainingPage() {
  return (
    <ModuleStub
      moduleName="Staff Training"
      phase={4}
      description="Compliance training, skill gaps, competency tracking"
      icon={<GraduationCap size={28} />}
    />
  );
}
