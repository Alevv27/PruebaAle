import { Routes } from "@angular/router";


import { UserRoleGuard } from "app/shared/guards/user-role.guard";
import { config } from "config";

import { ParametrosComponent } from './parametros/parametros.component';



export const SistemaRoutes: Routes = [
  {
    path: "parametros",
    component: ParametrosComponent,
    canActivate: [UserRoleGuard],
    data: { title: "Parametros", breadcrumb: "Parametros", roles: config.authRoles.sa }
  },
];
