// ============================================================
// PARRISH HALO — Seed Script
// Loads demo data from src/lib/demo-data.ts into the database.
// Usage: `npx prisma db seed` (requires DATABASE_URL).
// ============================================================

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { DEMO_PATIENTS, DEMO_ALERTS, DEMO_DOCUMENT_SCORES } from "../src/lib/demo-data";

const prisma = new PrismaClient();

const ORG_NAME = "Parrish Halo Demo";
const ADMIN_EMAIL = "admin@demo.local";
const ADMIN_PASSWORD = "demo";

async function main() {
  console.log("Seeding database...");

  // Organization (idempotent)
  let org = await prisma.organization.findFirst({ where: { name: ORG_NAME } });
  if (!org) {
    org = await prisma.organization.create({ data: { name: ORG_NAME } });
    console.log(`  + organization: ${org.name}`);
  } else {
    console.log(`  = organization: ${org.name} (exists)`);
  }

  // Admin user
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  const admin = await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: { passwordHash, role: "admin", organizationId: org.id, name: "Demo Admin" },
    create: {
      email: ADMIN_EMAIL,
      name: "Demo Admin",
      passwordHash,
      role: "admin",
      organizationId: org.id,
    },
  });
  console.log(`  = user: ${admin.email} (role=${admin.role})`);

  // Patients — wipe and reinsert so demo state is reproducible
  await prisma.patient.deleteMany({ where: { organizationId: org.id } });
  for (const p of DEMO_PATIENTS) {
    await prisma.patient.create({
      data: {
        id: p.id,
        firstName: p.firstName,
        lastName: p.lastName,
        dateOfBirth: new Date(p.dateOfBirth),
        admissionDate: new Date(p.admissionDate),
        lcdCategory: p.lcdCategory,
        icd10Primary: p.icd10Primary,
        icd10Secondary: p.icd10Secondary ?? [],
        certificationPeriod: p.certificationPeriod,
        certStartDate: new Date(p.certStartDate),
        certEndDate: new Date(p.certEndDate),
        attendingPhysician: p.attendingPhysician,
        hospicePhysician: p.hospicePhysician,
        levelOfCare: p.levelOfCare,
        status: p.status,
        complianceStatus: p.complianceStatus,
        cdiComposite: p.cdiComposite,
        preBillScore: p.preBillScore,
        organizationId: org.id,
      },
    });
  }
  console.log(`  + patients: ${DEMO_PATIENTS.length}`);

  // Document scores + issues
  let scoreCount = 0;
  let issueCount = 0;
  for (const ds of DEMO_DOCUMENT_SCORES) {
    await prisma.documentScore.create({
      data: {
        id: ds.id,
        patientId: ds.patientId,
        documentType: ds.documentType,
        score: ds.score,
        maxScore: ds.maxScore,
        scoredBy: ds.scoredBy,
        scoredAt: new Date(ds.scoredAt),
        organizationId: org.id,
        issues: {
          create: ds.issues.map((i) => ({
            severity: i.severity,
            category: i.category,
            description: i.description,
            location: i.location,
            suggestion: i.suggestion,
          })),
        },
      },
    });
    scoreCount++;
    issueCount += ds.issues.length;
  }
  console.log(`  + document scores: ${scoreCount} (with ${issueCount} issues)`);

  // Alerts
  await prisma.alert.deleteMany({ where: { organizationId: org.id } });
  for (const a of DEMO_ALERTS) {
    await prisma.alert.create({
      data: {
        id: a.id,
        type: a.type,
        module: a.module,
        title: a.title,
        description: a.description,
        patientId: a.patientId ?? null,
        acknowledged: a.acknowledged,
        createdAt: new Date(a.createdAt),
        organizationId: org.id,
      },
    });
  }
  console.log(`  + alerts: ${DEMO_ALERTS.length}`);

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
