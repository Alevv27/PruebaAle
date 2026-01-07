import { Routes } from "@angular/router";


import { UserRoleGuard } from "app/shared/guards/user-role.guard";
import { config } from "config";
import { DataEntryPosicionComponent } from "./data-entry-posicion/data-entry-posicion.component";
import { ConfiguracionDefectoComponent } from "./data-entry-posicion/configuracion-defecto/configuracion-defecto.component";

export const GestionDocumentoRoutes: Routes = [
  {
    path: "proceso",
    component: DataEntryPosicionComponent,
    canActivate: [UserRoleGuard],
    data: { title: "Proceso", breadcrumb: "Proceso", roles: config.authRoles.sa }
  },
  {
  path: "configuracion-defecto",
    component: ConfiguracionDefectoComponent,
    canActivate: [UserRoleGuard],
    data: { title: "configuracion-defecto", breadcrumb: "configuracion-defecto", roles: config.authRoles.sa },
  },
];
