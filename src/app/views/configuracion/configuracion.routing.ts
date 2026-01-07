import { Routes } from "@angular/router";


import { UserRoleGuard } from "app/shared/guards/user-role.guard";
import { config } from "config";
import { MisCertificadosComponent } from "./mis-certificados/mis-certificados.component";
import { SolicitarCertificadoComponent } from "./solicitar-certificado/solicitar-certificado.component";
import { ProfileSettingsComponent } from "./profile-settings/profile-settings.component";

export const ConfiguracionRoutes: Routes = [
  {
    path: "mis-certificados",
    component: MisCertificadosComponent,
    canActivate: [UserRoleGuard],
    data: { title: "Mis Certificados", breadcrumb: "Mis Certificados", roles: config.authRoles.sa }
  },

  {
    path: "solicitar-certificado",
    component: SolicitarCertificadoComponent,
    canActivate: [UserRoleGuard],
    data: { title: "Solicitar Certificados", breadcrumb: "Solicitar Certificados", roles: config.authRoles.sa }
  },
  
  {
    path: "profile-settings",
    component: ProfileSettingsComponent,
    canActivate: [UserRoleGuard],
    data: { title: "Mis Datos", breadcrumb: "Mis Datos", roles: config.authRoles.sa }
  }
];
