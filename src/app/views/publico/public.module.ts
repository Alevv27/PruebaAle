import { CommonModule } from "@angular/common";
import { NgModule, NO_ERRORS_SCHEMA } from "@angular/core";
import { FlexLayoutModule } from "@angular/flex-layout";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MatBadgeModule } from "@angular/material/badge";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatDialogModule } from "@angular/material/dialog";
import { MatListModule } from "@angular/material/list";
import { MatTooltipModule } from "@angular/material/tooltip";
import { RouterModule } from "@angular/router";
import { MatTableModule } from '@angular/material/table';
import { TranslateModule } from "@ngx-translate/core";
import { SharedPipesModule } from "app/shared/pipes/shared-pipes.module";
import { SharedMaterialModule } from "app/shared/shared-material.module";
import { SharedModule } from "app/shared/shared.module";
import { PdfJsViewerModule } from "ng2-pdfjs-viewer";
import { QuillModule } from "ngx-quill";
import { ConfiguracionFirmaUnloggedComponent } from "./components/configuracion-firma-unlogged/configuracion-firma-unlogged.component";
import { FirmaUnloggedComponent } from "./firma-sin-login/firma-unlogged.component";
import { PublicRoutes } from "./public.routing";
import { FirmaSinLogedPopup } from "./components/firma-sin-loged-popup/firma-sin-loged-popup.component";
import { RechazarSinLoginComponent } from "./components/rechazar-sin-login-popup/rechazar-sin-login-popup.component";
import { NgxDragResizeModule } from 'ngx-drag-resize';
import { FirmaUnloggedConConfiguracionComponent } from "./firma-sin-login/firma-sin-login-con-configuracion/firma-unlogged-con-configuracion.component";
import { FirmaUnloggedSinConfiguracionComponent } from "./firma-sin-login/firma-unlogger-sin-configuracion/firma-unlogger-sin-configuracion.component";
import { DescargarDocumentosFirmaUnloggedComponent } from "./components/descargar-documentos-firma-unlogged/descargar-documentos-firma-unlogged.component";
import { MiniComentarioComponent } from "./components/mini-comentario/mini-comentario.component";
import { FirmaClienteSinLoginComponent } from "./firma-cliente-sin-login-popup/firma-cliente-sin-login-popup.component";

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        MatListModule,
        MatCheckboxModule,
        MatTooltipModule,
        MatDialogModule,
        MatBadgeModule,
        FlexLayoutModule,
        QuillModule,
        SharedPipesModule,
        SharedMaterialModule,
        TranslateModule,
        SharedModule,
        PdfJsViewerModule,
        NgxDragResizeModule,
        MatTableModule,
        RouterModule.forChild(PublicRoutes)
    ],
    schemas: [
        NO_ERRORS_SCHEMA
    ],
    declarations: [
        FirmaUnloggedComponent,
        ConfiguracionFirmaUnloggedComponent,
        FirmaSinLogedPopup,
        RechazarSinLoginComponent,
        FirmaUnloggedConConfiguracionComponent,
        FirmaUnloggedSinConfiguracionComponent,
        DescargarDocumentosFirmaUnloggedComponent,
        MiniComentarioComponent,
        FirmaClienteSinLoginComponent,
    ]
})
export class PublicModule {}