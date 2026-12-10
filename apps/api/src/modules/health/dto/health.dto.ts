import { Type } from "class-transformer";
import { IsArray, IsDateString, IsIn, IsOptional, IsString, MinLength, ValidateNested } from "class-validator";
import type { ExamResult, ExamType } from "@hydra/db";

const EXAM_TYPES: ExamType[] = [
  "ADMISSIONAL",
  "PERIODICO",
  "DEMISSIONAL",
  "RETORNO_TRABALHO",
  "MUDANCA_RISCO",
];
const EXAM_RESULTS: ExamResult[] = ["APTO", "INAPTO", "PENDENTE"];

export class CreatePcmsoDto {
  @IsString()
  companyId!: string;

  @IsOptional()
  @IsString()
  branchId?: string;

  @IsString()
  @MinLength(2)
  title!: string;

  @IsOptional()
  @IsString()
  responsibleId?: string;

  @IsOptional()
  @IsDateString()
  validFrom?: string;

  @IsOptional()
  @IsDateString()
  validUntil?: string;

  @IsOptional()
  @IsDateString()
  issuedAt?: string;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsString()
  coordinatorName?: string;

  @IsOptional()
  @IsString()
  coordinatorCrm?: string;

  @IsOptional()
  @IsString()
  coordinatorUf?: string;

  @IsOptional()
  @IsString()
  coordinatorSpecialty?: string;

  @IsOptional()
  @IsString()
  examinersText?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  modelHtml?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  scheduleIds?: string[];
}

export class UpdatePcmsoDto {
  @IsOptional()
  @IsString()
  branchId?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  title?: string;

  @IsOptional()
  @IsString()
  responsibleId?: string;

  @IsOptional()
  @IsDateString()
  validFrom?: string;

  @IsOptional()
  @IsDateString()
  validUntil?: string;

  @IsOptional()
  @IsDateString()
  issuedAt?: string;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsString()
  coordinatorName?: string;

  @IsOptional()
  @IsString()
  coordinatorCrm?: string;

  @IsOptional()
  @IsString()
  coordinatorUf?: string;

  @IsOptional()
  @IsString()
  coordinatorSpecialty?: string;

  @IsOptional()
  @IsString()
  examinersText?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  modelHtml?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  scheduleIds?: string[];
}


export class MedicalExamItemDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsDateString()
  performedAt?: string | null;

  @IsOptional()
  @IsDateString()
  nextDueAt?: string | null;
}

export class CreateMedicalExamDto {
  @IsString()
  employeeId!: string;

  @IsOptional()
  @IsString()
  pcmsoId?: string;

  @IsIn(EXAM_TYPES)
  type!: ExamType;

  @IsOptional()
  @IsDateString()
  scheduledAt?: string;

  @IsOptional()
  @IsDateString()
  performedAt?: string;

  @IsOptional()
  @IsDateString()
  nextDueAt?: string;

  @IsOptional()
  @IsIn(EXAM_RESULTS)
  result?: ExamResult;

  /** Exames complementares feitos junto (ex.: audiometria). */
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MedicalExamItemDto)
  items?: MedicalExamItemDto[];
}

/** Edição do exame lançado: tudo opcional; data vazia (null) limpa o campo. */
export class UpdateMedicalExamDto {
  @IsOptional()
  @IsIn(EXAM_TYPES)
  type?: ExamType;

  @IsOptional()
  @IsDateString()
  scheduledAt?: string | null;

  @IsOptional()
  @IsDateString()
  performedAt?: string | null;

  @IsOptional()
  @IsDateString()
  nextDueAt?: string | null;

  @IsOptional()
  @IsIn(EXAM_RESULTS)
  result?: ExamResult;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MedicalExamItemDto)
  items?: MedicalExamItemDto[];
}

export class CreateAsoDto {
  @IsString()
  examId!: string;

  @IsIn(EXAM_RESULTS)
  result!: ExamResult;

  @IsOptional()
  @IsString()
  physicianId?: string;

  @IsOptional()
  @IsString()
  fileUrl?: string;
}

export class SyncAdmissionsDto {
  @IsString()
  companyId!: string;
}
