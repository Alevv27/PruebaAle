import { Routes } from "@angular/router";
import { NuevoGrupoComponent } from "./nuevo-grupo/nuevo-grupo.component";

export const OperacionesRoutes : Routes = [
    {
        path: 'nuevo-grupo',
        component: NuevoGrupoComponent,
        data: { title: "Nuevo grupo", breadcrumb: "Nuevo grupo" }
    }
]