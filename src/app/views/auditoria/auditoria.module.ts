import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialogModule } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FlexLayoutModule } from '@angular/flex-layout';
import { QuillModule } from 'ngx-quill';
import { SharedModule } from '../../shared/shared.module';
import { TranslateModule } from '@ngx-translate/core';
import { SharedPipesModule } from 'app/shared/pipes/shared-pipes.module';
import { AuditoriaRoutes } from './auditoria.routing';
import { ReportesComponent } from './reportes/reportes.component';
import { ConsumoFirmasComponent } from './consumo-firmas/consumo-firmas.component';
import { SharedMaterialModule } from 'app/shared/shared-material.module';
import { MatCardModule } from '@angular/material/card';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { MatChipsModule } from '@angular/material/chips';
import { AuditoriaService } from '../auditoria/auditoria.service';
import { CHART_EXAMPLE_COMPONENT_LIST } from './consumo-firmas';
import { NgxEchartsModule } from 'ngx-echarts';
import { ReportesPopupComponent } from './reportes/reportes-popup/reportes-popup-component';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { ReporteEliminarComponent } from './reportes/reportes-eliminar-popup/reporte-eliminar.component';
@NgModule({
  imports: [
    NgxEchartsModule,
    MatChipsModule,
    NgxDatatableModule,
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
    SharedMaterialModule,
    MatSnackBarModule,
    MatSlideToggleModule,
    TranslateModule,
    SharedModule,
    RouterModule.forChild(AuditoriaRoutes)
  ],
  declarations: [
    ReportesComponent, 
    ReportesPopupComponent, 
    ConsumoFirmasComponent, 
    ReporteEliminarComponent, 
    ...CHART_EXAMPLE_COMPONENT_LIST],
  providers: [
    AuditoriaService,
    {provide: MAT_DATE_LOCALE, useValue: 'es-ES'}
  ],
  exports: [...CHART_EXAMPLE_COMPONENT_LIST],
  entryComponents: [ReportesPopupComponent,...CHART_EXAMPLE_COMPONENT_LIST]
})
export class AuditoriaModule {
  
}