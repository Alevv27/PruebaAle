import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatButtonModule } from "@angular/material/button";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { RouterModule } from "@angular/router";
import { NuevoGrupoComponent } from "./nuevo-grupo/nuevo-grupo.component";
import { OperacionesRoutes } from "../operaciones/operaciones.routing";
import { MatToolbarModule } from "@angular/material/toolbar";
import { FlexLayoutModule } from "@angular/flex-layout";
import { MatInputModule } from "@angular/material/input";
import { FileUploadModule } from "ng2-file-upload";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { TranslateModule } from "@ngx-translate/core";
import { MatStepperModule } from "@angular/material/stepper";
import { MatSelectModule } from "@angular/material/select";
import { SharedMaterialModule } from "app/shared/shared-material.module";

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,

        MatSelectModule,
        MatToolbarModule,
        MatFormFieldModule,
        MatButtonModule,
        MatProgressSpinnerModule,
        MatInputModule,
        MatStepperModule,     
        MatSelectModule,   
        SharedMaterialModule,

        FlexLayoutModule,

        FileUploadModule,
        TranslateModule,
        RouterModule.forChild(OperacionesRoutes)
    ],
    declarations: [
        NuevoGrupoComponent,
    ]
})
export class OperacionesModule {}