import { ValidacionPdf } from "./validacion-pdf/validacion-pdf.component";

export const validacionesRoutes = [
    {
        path: "validacion-pdf",
        component: ValidacionPdf,
        //canActivate: [],
        data: { title: "Validar PDF", breadcrumb: "Validar PRF" }
    },
]