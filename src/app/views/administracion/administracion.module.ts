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
import { AdministracionRoutes } from './administracion.routing';
import { EmpresaComponent } from './empresa/empresa.component';
import { EmpresaProveedorComponent } from './empresa-proveedor/empresa-proveedor.component';
import { PersonalComponent } from './personal/personal.component';
import { UsuarioComponent } from './usuario/usuario.component';
import { UsuarioProveedorComponent } from './usuario-proveedor/usuario-proveedor.component';
import { MatCardModule } from '@angular/material/card';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { MatChipsModule } from '@angular/material/chips';
import { EmpresaPopupComponent } from './empresa/empresa-popup/empresa-popup.component';
import { UsuarioPopupComponent } from './usuario/usuario-popup/usuario-popup.component';
import { UsuarioProveedorPopupComponent } from './usuario-proveedor/usuario-proveedor-popup/usuario-proveedor-popup.component';
import { EmpresaProveedorPopupComponent } from './empresa-proveedor/empresa-proveedor-popup/empresa-proveedor-popup.component';
import { MessageDialog } from 'app/shared/message-dialog/message-dialog.component';
import { PersonalPopupComponent } from './personal/personal-popup/personal-popup.component';
import { MatSelectModule } from '@angular/material/select';
import {  MatAutocompleteModule } from '@angular/material/autocomplete';
import { UsuarioBuscarComponent } from './usuario/usuario-buscar/usuario-buscar.component';
import { MatTableModule } from '@angular/material/table';
import { MatRadioModule } from '@angular/material/radio';
import { UsuarioProveedorDeletePopupComponent } from './usuario-proveedor/usuario-proveedor-delete-popup/usuario-proveedor-delete-popup.component';
import { UsuarioProveedorBuscarComponent } from './usuario-proveedor/usuario-proveedor-buscar/usuario-proveedor-buscar.component';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDividerModule } from '@angular/material/divider';
import { EmpresaProveedorDeletePopup } from './empresa-proveedor/empresa-proveedor-delete-popup/empresa-proveedor-delete-popup.component';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { BuscarEmpresaPopupComponent } from './usuario/usuario-popup/buscar-empresa-popup/buscar-empresa-popup.component';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule } from '@angular/material/paginator';


@NgModule({
  imports: [
    MatRadioModule,
    MatAutocompleteModule,
    MatProgressSpinnerModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatProgressBarModule,
    MatSelectModule,
    MatChipsModule,
    MatTableModule,
    MatPaginatorModule,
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
    MatSnackBarModule,
    MatSlideToggleModule,
    TranslateModule,
    SharedModule,
    MatDividerModule,
    RouterModule.forChild(AdministracionRoutes)
  ],
  declarations: [
    EmpresaComponent,
    EmpresaProveedorComponent,
    PersonalComponent,
    UsuarioComponent,
    UsuarioProveedorComponent,
    EmpresaPopupComponent, 
    UsuarioPopupComponent, 
    UsuarioProveedorPopupComponent, 
    EmpresaProveedorPopupComponent,
    EmpresaProveedorDeletePopup, 
    MessageDialog,
    PersonalPopupComponent, 
    UsuarioBuscarComponent, 
    UsuarioProveedorDeletePopupComponent, 
    UsuarioProveedorBuscarComponent,
    BuscarEmpresaPopupComponent
  ],
  providers: [
    MatDatepickerModule, 
    MatFormFieldModule, 
    {provide: MAT_DATE_LOCALE, useValue: 'es-ES'}
  ],
  schemas: [
    NO_ERRORS_SCHEMA
  ],
  entryComponents: [EmpresaPopupComponent, UsuarioPopupComponent, BuscarEmpresaPopupComponent, UsuarioProveedorPopupComponent, EmpresaProveedorPopupComponent, MessageDialog]
})
export class AdministracionModule {
  
}