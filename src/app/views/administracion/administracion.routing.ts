import { Routes } from "@angular/router";


import { UserRoleGuard } from "app/shared/guards/user-role.guard";
import { config } from "config";
import { EmpresaComponent } from './empresa/empresa.component';
import { EmpresaProveedorComponent } from './empresa-proveedor/empresa-proveedor.component';
import { UsuarioComponent } from './usuario/usuario.component';
import { PersonalComponent } from './personal/personal.component';
import { UsuarioProveedorComponent } from './usuario-proveedor/usuario-proveedor.component';

export const AdministracionRoutes: Routes = [
{
    path: "empresa",
    component: EmpresaComponent,
    canActivate: [UserRoleGuard],
    data: { title: "Empresa", breadcrumb: "Empresa", roles: config.authRoles.sa }
  },
  {
    path: "empresa-proveedor",
    component: EmpresaProveedorComponent,
    canActivate: [UserRoleGuard],
    data: { title: "Empresa Proveedor", breadcrumb: "Empresa Proveedor", roles: config.authRoles.sa }
  },
  /*
  {
    path: "personal",
    component: PersonalComponent,
    canActivate: [UserRoleGuard],
    data: { title: "Personal", breadcrumb: "Personal", roles: config.authRoles.sa }
  },
  */
  {
    path: "usuario",
    component: UsuarioComponent,
    canActivate: [UserRoleGuard],
    data: { title: "Usuario", breadcrumb: "Usuario", roles: config.authRoles.sa }
  },
  {
    path: "usuario-proveedor",
    component: UsuarioProveedorComponent,
    canActivate: [UserRoleGuard],
    data: { title: "Usuario Proveedor", breadcrumb: "Usuario Proveedor", roles: config.authRoles.sa }
  }
];
