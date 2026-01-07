import { Routes } from "@angular/router";


import { UserRoleGuard } from "app/shared/guards/user-role.guard";
import { config } from "config";
import { ReportesComponent } from './reportes/reportes.component';

import { ConsumoFirmasComponent } from './consumo-firmas/consumo-firmas.component';



export const AuditoriaRoutes: Routes = [
{
    path: "reportes",
    component: ReportesComponent,
    canActivate: [UserRoleGuard],
    data: { title: "Reportes", breadcrumb: "Reportes", roles: config.authRoles.sa }
  },
   
  {
    path: "consumo-firmas",
    component: ConsumoFirmasComponent,
    canActivate: [UserRoleGuard],
    data: { title: "Consumo Firmas", breadcrumb: "Consumo Firmas", roles: config.authRoles.sa }
  }
];
