import { Routes } from '@angular/router';
import { AdminLayoutComponent } from './shared/components/layouts/admin-layout/admin-layout.component';
import { AuthLayoutComponent } from './shared/components/layouts/auth-layout/auth-layout.component';
import { SigninComponent } from './views/sessions/signin/signin.component';
import { ConfigurationGuard, GestionDocumentoGuard, ProcesosGuard, 
  AdministracionGuard, AuditoriaGuard, SistemaGuard, Validador } from './shared/guards/guards';
import { NoPermitidoComponent } from './shared/guards/nopermitido.component';
import { WelcomeComponent } from './views/welcome/welcome.component';

export const rootRouterConfig: Routes = [
  { 
    path: '', 
    component: SigninComponent,
    pathMatch: 'full' 
  },
  {
    path: '', 
    component: AuthLayoutComponent,
    children: [
      { 
        path: 'sessions', 
        loadChildren: () => import('./views/sessions/sessions.module').then(m => m.SessionsModule),
        data: { title: 'Session'} 
      }
    ]
  },
  {
    path: '', 
    component: AdminLayoutComponent,
    children: [
      {
        path: 'welcome',
        canActivate: [Validador],
        component: WelcomeComponent,
      },
      { 
        path: 'configuracion', 
        canActivate: [ConfigurationGuard],
        loadChildren: () => import('./views/configuracion/configuracion.module').then(m => m.ConfiguracionModule), 
        data: { title: 'CONFIGURACION', breadcrumb: 'configuracion'}
      },
      { 
        path: 'gestion-documento', 
        canActivate: [GestionDocumentoGuard],
        loadChildren: () => import('./views/gestion-documento/gestion-documento.module').then(m => m.GestionDocumentoModule), 
        data: { title: 'GESTION-DOCUMENTO', breadcrumb: 'Gestion-Documento'}
      },
      { 
        path: 'procesos', 
        canActivate: [ProcesosGuard],
        loadChildren: () => import('./views/procesos/procesos.module').then(m => m.ProcesosModule), 
        data: { title: 'PROCESOS', breadcrumb: 'Procesos'}
      },
      { 
        path: 'validaciones', 
        //canActivate: [],
        loadChildren: () => import('./views/validaciones/validaciones.module').then(m => m.ValidacionesModule), 
        data: { title: 'VALIDACIONES', breadcrumb: 'Validaciones'}
      },
      { 
        path: 'portal-firmas', 
        canActivate: [ProcesosGuard],
        loadChildren: () => import('./views/portal-firmas/portal-firmas.module').then(m => m.PortalFirmasModule), 
        data: { title: 'PORTAL FIRMAS', breadcrumb: 'Portal Firmas'}
      },
      { 
        path: 'administracion', 
        canActivate: [AdministracionGuard],
        loadChildren: () => import('./views/administracion/administracion.module').then(m => m.AdministracionModule), 
        data: { title: 'ADMINISTRACION', breadcrumb: 'Administracion'}
      },
      { 
        path: 'auditoria', 
        canActivate: [AuditoriaGuard],
        loadChildren: () => import('./views/auditoria/auditoria.module').then(m => m.AuditoriaModule), 
        data: { title: 'AUDITORIA', breadcrumb: 'Auditoria'}
      },
      { 
        path: 'sistema',
        canActivate: [SistemaGuard], 
        loadChildren: () => import('./views/sistema/sistema.module').then(m => m.SistemaModule), 
        data: { title: 'SISTEMA', breadcrumb: 'Sistema'}
      },
      {
        path: 'operaciones',
        loadChildren: () => import('./views/operaciones/operaciones.module').then(m => m.OperacionesModule),
        data: { title: 'OPERACIONES', breadcrumb: 'Operaciones'}
      },
      {
        path: 'nopermitido',
        component: NoPermitidoComponent
      }
    ]
  },
  {
    path: 'public',
    loadChildren: () => import('./views/publico/public.module').then(m => m.PublicModule),
    data: { title: 'Publico'}
  },
  { 
    path: '**',
    redirectTo: ''
  }
];

