import { PortalFirmasRoutes } from './portal-firmas.routing';
import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { RouterModule } from '@angular/router';
import { FlexLayoutModule } from '@angular/flex-layout';

import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { MatToolbarModule } from '@angular/material/toolbar';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatInputModule } from '@angular/material/input';
import { MatDialogModule } from '@angular/material/dialog';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTooltipModule } from '@angular/material/tooltip';
import { QuillModule } from 'ngx-quill';
import { SharedPipesModule } from 'app/shared/pipes/shared-pipes.module';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatPaginatorModule } from '@angular/material/paginator';
import { SharedModule } from 'app/shared/shared.module';
import { MatFormFieldModule } from '@angular/material/form-field';
import { SharedMaterialModule } from 'app/shared/shared-material.module';
import { ConfigurarParametroComponent } from './portal-firmas/configurar-parametro/configurar-parametro.component';
import { FileUploadModule } from 'ng2-file-upload';
import { PortalFirmasComponent } from './portal-firmas/portal-firmas.component';
import { DocumentosFirmadosComponent } from './documentos-firmados/documentos-firmados.component';
import { VerDocumentoComponent } from './portal-firmas/ver-documento/ver-documento.component';
import { PdfJsViewerModule } from 'ng2-pdfjs-viewer';
import { EnviarDocumentoComponent } from './documentos-firmados/enviar-documento/enviar-documento.component';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { TranslateModule } from '@ngx-translate/core';

@NgModule({
  imports: [
    SharedModule,
    MatPaginatorModule,
    MatTableModule,
    MatDatepickerModule,
    MatChipsModule,
    NgxDatatableModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedMaterialModule,
    //PerfectScrollbarModule,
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
    MatFormFieldModule,
    MatSlideToggleModule,

    PdfJsViewerModule ,
    TranslateModule,
    MatCheckboxModule,
    MatProgressBarModule,

    FileUploadModule,

    
    RouterModule.forChild(PortalFirmasRoutes)
  ],
  declarations: [ ConfigurarParametroComponent, PortalFirmasComponent, DocumentosFirmadosComponent, VerDocumentoComponent, EnviarDocumentoComponent],
  schemas: [
    NO_ERRORS_SCHEMA
  ],
  providers: [],
  exports: []
})
export class PortalFirmasModule {
  
  
}