import { CommonModule } from "@angular/common";
import { NgModule, NO_ERRORS_SCHEMA } from "@angular/core";
import { FlexLayoutModule } from "@angular/flex-layout";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MatAutocompleteModule } from "@angular/material/autocomplete";
import { MatButtonModule } from "@angular/material/button";
import { MatCardModule } from "@angular/material/card";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatChipsModule } from "@angular/material/chips";
import { MatDialogModule } from "@angular/material/dialog";
import { MatExpansionModule } from "@angular/material/expansion";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatListModule } from "@angular/material/list";
import { MatMenuModule } from "@angular/material/menu";
import { MatPaginatorModule } from "@angular/material/paginator";
import { MatProgressBarModule } from "@angular/material/progress-bar";
import { MatSelectModule } from "@angular/material/select";
import { MatSidenavModule } from "@angular/material/sidenav";
import { MatSlideToggleModule } from "@angular/material/slide-toggle";
import { MatSnackBarModule } from "@angular/material/snack-bar";
import { MatToolbarModule } from "@angular/material/toolbar";
import { MatTooltipModule } from "@angular/material/tooltip";
import { TranslateModule } from "@ngx-translate/core";
import { SharedPipesModule } from "app/shared/pipes/shared-pipes.module";
import { SharedModule } from "app/shared/shared.module";
import { QuillModule } from "ngx-quill";
import { ConfirmPopupComponent } from "./confirm-popup/confirm-popup.component";
import { InfoPopupComponent } from "./info-popup/info-popup.component";

@NgModule({
    imports: [
        MatAutocompleteModule,
        MatProgressBarModule,
        MatSelectModule,
        MatChipsModule,
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        MatIconModule,
        MatButtonModule,
        MatToolbarModule,
        MatSidenavModule,
        MatMenuModule,
        MatInputModule,
        MatDialogModule,
        MatListModule,
        MatCheckboxModule,
        MatTooltipModule,
        MatExpansionModule,
        FlexLayoutModule,
        QuillModule,
        SharedPipesModule,
        MatCardModule,
        MatSnackBarModule,
        MatSlideToggleModule,
        TranslateModule,
        SharedModule,
        MatPaginatorModule,
    ],
    schemas: [
        NO_ERRORS_SCHEMA,
    ],
    providers: [

    ],
    declarations: [
        ConfirmPopupComponent, InfoPopupComponent,
    ],
    exports: [
        ConfirmPopupComponent,
    ],
})
export class UtilModule {}