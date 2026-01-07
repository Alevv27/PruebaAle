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
import { MatSelectModule } from '@angular/material/select';
import {  MatAutocompleteModule } from '@angular/material/autocomplete';
import { ConfiguracionRoutes } from './configuracion.routing';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatRadioModule } from '@angular/material/radio';
import { ProfileSettingsComponent } from './profile-settings/profile-settings.component';
import { MatTabsModule } from '@angular/material/tabs';
import { AyudaPopupComponent } from './ayuda-popup/ayuda-popup.component';
import { SignaturePadModule } from 'ngx-signaturepad';
import { MatSliderModule } from '@angular/material/slider';
import { SolicitarCertificadoComponent } from './solicitar-certificado/solicitar-certificado.component';


@NgModule({
  imports: [
    SignaturePadModule ,
    MatRadioModule,
MatFormFieldModule,
     MatTableModule,
    MatAutocompleteModule,
    MatCheckboxModule,
    MatSelectModule,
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
    MatSliderModule,
    FlexLayoutModule,
    QuillModule,
    SharedPipesModule,
    MatCardModule,
    MatSnackBarModule,
    MatSlideToggleModule,
    TranslateModule,
    SharedModule,
    MatTabsModule,
    RouterModule.forChild(ConfiguracionRoutes)
  ],
  declarations: [ ProfileSettingsComponent, AyudaPopupComponent,SolicitarCertificadoComponent ],
  providers: [],
  schemas: [
    NO_ERRORS_SCHEMA
  ],
  entryComponents: [ProfileSettingsComponent]
})
export class ConfiguracionModule {
  
}