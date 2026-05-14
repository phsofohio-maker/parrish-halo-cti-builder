"use client";

import { ModuleStub } from "@/components/ui";
import { DollarSign } from "lucide-react";

export default function FinancialRiskPage() {
  return (
    <ModuleStub
      moduleName="Financial Risk"
      phase={3}
      description="Cap tracking, reimbursement forecasting, denial costs"
      icon={<DollarSign size={28} />}
    />
  );
}
