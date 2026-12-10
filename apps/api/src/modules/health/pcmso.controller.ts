import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Res } from "@nestjs/common";
import type { Response } from "express";
import { CurrentUser } from "../../core/decorators/current-user.decorator";
import { RequirePermission } from "../../core/decorators/require-permission.decorator";
import { PERMISSIONS } from "../../core/permissions/permissions";
import type { HydraRequestUser } from "../../core/auth/jwt.types";
import { PcmsoService } from "./pcmso.service";
import { CreatePcmsoDto, UpdatePcmsoDto } from "./dto/health.dto";
import { PcmsoProgramService } from "./pcmso-program.service";
import { PcmsoPdfService } from "./pcmso-pdf.service";
import { pcmsoDefaultModelHtml } from "./pcmso-model.util";
import { assertCompanyInScope } from "../org/scope.util";

@Controller("health/pcmso")
export class PcmsoController {
  constructor(
    private readonly pcmso: PcmsoService,
    private readonly programs: PcmsoProgramService,
    private readonly pdf: PcmsoPdfService,
  ) {}

  @Get("model-default")
  @RequirePermission(PERMISSIONS.HEALTH_READ)
  modelDefault() {
    return { html: pcmsoDefaultModelHtml() };
  }

  /** Exames por GHE e cargo + pendências, montados do cadastro da empresa. */
  @Get("program")
  @RequirePermission(PERMISSIONS.HEALTH_READ)
  program(@CurrentUser() user: HydraRequestUser, @Query("companyId") companyId: string) {
    assertCompanyInScope(user.assignments, PERMISSIONS.HEALTH_READ, companyId);
    return this.programs.build(user.tenantId, companyId);
  }


  @Get()
  @RequirePermission(PERMISSIONS.HEALTH_READ)
  list(@CurrentUser() user: HydraRequestUser) {
    return this.pcmso.list(user.tenantId, user.assignments);
  }

  @Get(":id")
  @RequirePermission(PERMISSIONS.HEALTH_READ)
  get(@CurrentUser() user: HydraRequestUser, @Param("id") id: string) {
    return this.pcmso.get(user.tenantId, id, user.assignments);
  }

  @Get(":id/pdf")
  @RequirePermission(PERMISSIONS.HEALTH_READ)
  async downloadPdf(@CurrentUser() user: HydraRequestUser, @Param("id") id: string, @Res() res: Response) {
    const { buffer, filename } = await this.pdf.generate(user.tenantId, id, user.assignments);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.send(buffer);
  }

  @Patch(":id")
  @RequirePermission(PERMISSIONS.HEALTH_WRITE)
  update(@CurrentUser() user: HydraRequestUser, @Param("id") id: string, @Body() dto: UpdatePcmsoDto) {
    return this.pcmso.update(user.tenantId, id, dto, user.id, user.assignments);
  }

  @Delete(":id")
  @RequirePermission(PERMISSIONS.HEALTH_WRITE)
  remove(@CurrentUser() user: HydraRequestUser, @Param("id") id: string) {
    return this.pcmso.remove(user.tenantId, id, user.id, user.assignments);
  }

  @Post()
  @RequirePermission(PERMISSIONS.HEALTH_WRITE)
  create(@CurrentUser() user: HydraRequestUser, @Body() dto: CreatePcmsoDto) {
    return this.pcmso.create(user.tenantId, dto, user.id, user.assignments);
  }

  @Post(":id/approve")
  @RequirePermission(PERMISSIONS.HEALTH_WRITE)
  approve(@CurrentUser() user: HydraRequestUser, @Param("id") id: string) {
    return this.pcmso.approve(user.tenantId, id, user.id, user.assignments);
  }
}
