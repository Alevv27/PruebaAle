import { Routes } from "@angular/router";


import { UserRoleGuard } from "app/shared/guards/user-role.guard";
import { config } from "config";
import { PendienteComponent } from "./pendiente/pendiente.component";
import { CursoComponent } from "./curso/curso.component";
import { FirmadosComponent } from "./firmados/firmados.component";
import { RechazadosComponent } from "./rechazados/rechazados.component";
import { ProcesosNoFirmadosGuard } from "app/shared/guards/guards";
import { AprobarComponent } from "./aprobar/aprobar.component";
import { TestFirmaVisorComponent } from './test-firma-visor/test-firma-visor.component';


export const ProcesosRoutes: Routes = [
  {
    path: "aprobar",
    component: AprobarComponent,
    canActivate: [ProcesosNoFirmadosGuard],
    data: { title: "Por Aprobar", breadcrumb: "Por Aprobar", roles: config.authRoles.sa }
  },
  {
    path: "pendiente",
    component: PendienteComponent,
    canActivate: [ProcesosNoFirmadosGuard],
    data: { title: "Pendiente", breadcrumb: "Pendiente", roles: config.authRoles.sa }
  },
  {
    path: "curso",
    component: CursoComponent,
    canActivate: [ProcesosNoFirmadosGuard],
    data: { title: "En Curso", breadcrumb: "En Curso", roles: config.authRoles.sa }
  },
  {
    path: "firmados",
    component: FirmadosComponent,
    canActivate: [UserRoleGuard],
    data: { title: "Firmados", breadcrumb: "Firamdos", roles: config.authRoles.sa }
  },
  {
    path: "rechazados",
    component: RechazadosComponent,
    canActivate: [ProcesosNoFirmadosGuard],
    data: { title: "Rechazados", breadcrumb: "Rechazados", roles: config.authRoles.sa }
  },
  {
    path: "test-firma-visor",
    component: TestFirmaVisorComponent,
    canActivate: [UserRoleGuard],
    data: { title: "Test Firma Visor", breadcrumb: "Test Firma Visor", roles: config.authRoles.sa }
  }
];
