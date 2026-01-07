import { Routes } from "@angular/router";
import { FirmaUnloggedComponent } from "./firma-sin-login/firma-unlogged.component";

export const PublicRoutes: Routes = [
    {
        path: "firma",
        component: FirmaUnloggedComponent,
        canActivate: [],
        data: { title: "Reportes", breadcrumb: "Reportes" }
    }
]