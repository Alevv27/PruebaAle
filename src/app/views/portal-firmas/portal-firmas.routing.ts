import { Routes } from "@angular/router";


import { UserRoleGuard } from "app/shared/guards/user-role.guard";
import { config } from "config";
import { ProcesosNoFirmadosGuard } from "app/shared/guards/guards";
import { PortalFirmasComponent } from "./portal-firmas/portal-firmas.component";
import { DocumentosFirmadosComponent } from "./documentos-firmados/documentos-firmados.component";


export const PortalFirmasRoutes: Routes = [
  {
    path: "portal-firmas",
    component: PortalFirmasComponent,
    canActivate: [ProcesosNoFirmadosGuard],
    data: { title: "Portal Firmas", breadcrumb: "Portal Firmas", roles: config.authRoles.sa }
  },
  {
    path: "documentos-firmados",
    component: DocumentosFirmadosComponent,
    canActivate: [ProcesosNoFirmadosGuard],
    data: { title: "Documentos Firmados", breadcrumb: "Documentos Firmados", roles: config.authRoles.sa }
  }
];
