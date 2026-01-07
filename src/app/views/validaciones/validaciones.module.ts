import { CommonModule } from "@angular/common";
import { NgModule, NO_ERRORS_SCHEMA } from "@angular/core";
import { FlexLayoutModule } from "@angular/flex-layout";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatDialogModule } from "@angular/material/dialog";
import { MatIconModule } from "@angular/material/icon";
import { MatProgressBarModule } from "@angular/material/progress-bar";
import { MatTableModule } from "@angular/material/table";
import { MatToolbarModule } from "@angular/material/toolbar";
import { MatTooltipModule } from "@angular/material/tooltip";
import { RouterModule } from "@angular/router";
import { FileUploadModule } from "ng2-file-upload";
import { InfoValidacionDialog } from "./info-validacion-dialog/info-validacion-dialog.component";
import { ValidacionPdf } from "./validacion-pdf/validacion-pdf.component";
import { validacionesRoutes } from "./validaciones.routing";
import { MatChipsModule } from '@angular/material/chips';
import { MatExpansionModule } from '@angular/material/expansion';
import { TranslateModule } from "@ngx-translate/core";

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        MatToolbarModule,
        MatTableModule,
        MatButtonModule,
        MatProgressBarModule,
        MatIconModule,
        MatTooltipModule,
        MatDialogModule,
        MatChipsModule,
        MatExpansionModule,
        FlexLayoutModule,
        FileUploadModule,
        TranslateModule,
        RouterModule.forChild(validacionesRoutes)
    ],
    declarations: [
        ValidacionPdf, 
        InfoValidacionDialog
    ],
    schemas: [
        NO_ERRORS_SCHEMA
    ],
    providers: [],
    exports: []
})
export class ValidacionesModule { }