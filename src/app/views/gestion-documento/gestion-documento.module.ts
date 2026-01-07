import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialogModule } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FlexLayoutModule } from '@angular/flex-layout';
import { QuillModule } from 'ngx-quill';
import { TranslateModule } from '@ngx-translate/core';

import { SharedPipesModule } from 'app/shared/pipes/shared-pipes.module';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { SharedModule } from '../../shared/shared.module';
import { MatCardModule } from '@angular/material/card';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { MatChipsModule } from '@angular/material/chips';
import { MessageDialog } from 'app/shared/message-dialog/message-dialog.component';
import {  MatAutocompleteModule } from '@angular/material/autocomplete';

import { GestionDocumentoRoutes } from "./gestion-documento.routing";
import { ProcesoComponent } from './proceso/proceso.component';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { FileUploadModule } from 'ng2-file-upload';
import { ProcesoPopupComponent } from './proceso/proceso-popup/proceso-popup.component';
import { MatRadioModule } from '@angular/material/radio';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { NgxEchartsModule } from 'ngx-echarts';
import { UtilModule } from '../utils/util.module';
import { DataEntryPosicionComponent } from './data-entry-posicion/data-entry-posicion.component';
import { ConfigurarFirmaComponent } from './configurar-firma/configurar-firma.component';
import { NgxDragResizeModule } from 'ngx-drag-resize';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatBadgeModule } from '@angular/material/badge';
import { MatFormFieldModule } from "@angular/material/form-field";
import { ConfiguracionDefectoComponent } from './data-entry-posicion/configuracion-defecto/configuracion-defecto.component';

@NgModule({
  imports: [
    UtilModule,
    MatRadioModule,
    MatTableModule,
    MatAutocompleteModule,
    MatCheckboxModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatChipsModule,
    NgxDatatableModule,
    NgxEchartsModule,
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
    FileUploadModule,
    NgxDragResizeModule,
    MatBadgeModule,
    MatFormFieldModule,
    RouterModule.forChild(GestionDocumentoRoutes)
  ],
  schemas: [
    NO_ERRORS_SCHEMA
  ],
  declarations: [ProcesoComponent, ProcesoPopupComponent, DataEntryPosicionComponent, ConfigurarFirmaComponent, ConfiguracionDefectoComponent],
  exports: []
})
export class GestionDocumentoModule {
  
}