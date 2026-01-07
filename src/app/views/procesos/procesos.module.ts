import { ProcesosRoutes } from './procesos.routing';
import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableModule } from '@angular/material/table';
import { RouterModule } from '@angular/router';
import { FlexLayoutModule } from '@angular/flex-layout';
import { CursoComponent } from './curso/curso.component';
import { PendienteComponent } from './pendiente/pendiente.component';
import { FirmadosComponent } from './firmados/firmados.component';
import { RechazadosComponent } from './rechazados/rechazados.component';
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
import { FirmarHsmPopupComponent } from './pendiente/firmar-hsm-popup/firmar-hsm-popup.component';
import { ProcesoDetallePopupComponent } from './component/proceso-detalle-popup/proceso-detalle-popup.component';
import { VerDocumentoPopupComponent } from './component/ver-documento-popup/ver-documento-popup.component';
import { RechazarProcesoPopupComponent } from './component/rechazar-proceso-popup/rechazar-proceso-popup.component';
import { SharedModule } from 'app/shared/shared.module';
import { FirmarTokenPopupComponent } from './pendiente/firmar-token-popup/firmar-token-popup.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { DescargarDocumentosComponent } from './component/descargar-documentos/descargar-documentos.component';
import { SharedMaterialModule } from 'app/shared/shared-material.module';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { AprobarComponent } from './aprobar/aprobar.component';
import { ConfiguracionFirmaComponent } from './pendiente/configuracion-firma/configuracion-firma.component';
import { SignaturePadModule } from 'ngx-signaturepad';
import { MatSliderModule } from '@angular/material/slider';
import { FirmaClientePopup } from './pendiente/firma-cliente/firma-cliente.component';
import { TranslateModule } from '@ngx-translate/core';
import { TestFirmaVisorComponent } from './test-firma-visor/test-firma-visor.component';
import { ComentariosComponent } from './pendiente/comentarios/comentarios.component';
import { FirmaConLoginComponent } from './component/firma-con-login/firma-con-login.component';
import { RechazarLoginComponent } from './component/firma-con-login/rechazar-loged-popup/rechazar-loged-popup.component';
import { FirmaLogedPopup } from './component/firma-con-login/firma-loged-popup/firma-loged-popup.component';
import { CompartirComponent } from './firmados/compartir/compartir.component';
import { FirmaMutlipleDocumentoComponent } from './pendiente/firma-multiple-documento/firma-multiple-documento.component';
import { NgxDragResizeModule } from 'ngx-drag-resize';
import { PdfJsViewerModule } from 'ng2-pdfjs-viewer';
import { FirmarMultipleDocumentoPopupComponent } from './pendiente/firmar-multiple-documento-popup/firmar-multiple-documento-popup.component';
import { FirmaMutlipleDocumentoPFComponent } from './pendiente/firma-multiple-documento-pf/firma-multiple-documento-pf.component';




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
    MatSliderModule,
    SignaturePadModule,
    TranslateModule,
    PdfJsViewerModule,
    NgxDragResizeModule,
    RouterModule.forChild(ProcesosRoutes)
  ],
  declarations: [
    CompartirComponent, 
    ComentariosComponent,
    CursoComponent, 
    PendienteComponent,
    AprobarComponent, 
    FirmadosComponent, 
    RechazadosComponent, 
    FirmarHsmPopupComponent, 
    FirmaClientePopup,
    ProcesoDetallePopupComponent, 
    VerDocumentoPopupComponent, 
    RechazarProcesoPopupComponent, 
    FirmarTokenPopupComponent, 
    DescargarDocumentosComponent,
    ConfiguracionFirmaComponent,
    TestFirmaVisorComponent,
    FirmaConLoginComponent,
    RechazarLoginComponent,
    FirmaLogedPopup,
    CompartirComponent,
    FirmaMutlipleDocumentoComponent,
    FirmarMultipleDocumentoPopupComponent,
    FirmaMutlipleDocumentoPFComponent
  ],
  schemas: [
    NO_ERRORS_SCHEMA
  ],
  providers: [
    {provide: MAT_DATE_LOCALE, useValue: 'es-ES'},
  ],
  exports: []
})
export class ProcesosModule {
  
  
}