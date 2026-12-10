-- PCMSO como documento (laudos) e marcações dos exames por situação (NR-7)
ALTER TABLE "pcmso"
  ADD COLUMN "code" TEXT,
  ADD COLUMN "issuedAt" TIMESTAMP(3),
  ADD COLUMN "coordinatorName" TEXT,
  ADD COLUMN "coordinatorCrm" TEXT,
  ADD COLUMN "coordinatorUf" TEXT,
  ADD COLUMN "coordinatorSpecialty" TEXT,
  ADD COLUMN "examinersText" TEXT,
  ADD COLUMN "modelHtml" TEXT,
  ADD COLUMN "description" TEXT,
  ADD COLUMN "scheduleIds" TEXT[];

ALTER TABLE "position_exams"
  ADD COLUMN "onAdmission" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN "afterAdmissionMonths" INTEGER,
  ADD COLUMN "onReturn" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "onChange" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN "onDismissal" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "hazard_exams"
  ADD COLUMN "onAdmission" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN "afterAdmissionMonths" INTEGER,
  ADD COLUMN "onReturn" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "onChange" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN "onDismissal" BOOLEAN NOT NULL DEFAULT false;
