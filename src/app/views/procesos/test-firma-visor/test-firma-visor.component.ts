import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { NotificacionService } from '../../../services/softnet/notificacion.service';
import { AppLoaderService } from 'app/shared/services/app-loader/app-loader.service';
import { ToastService } from 'app/shared/services/toast-service';
import { LocalStoreService } from 'app/shared/services/local-store.service';
import { MenuService } from 'app/services/softnet/menu.service';
import { ActivatedRoute } from '@angular/router';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import * as moment from 'moment';

@Component({
  selector: 'app-test-firma-visor',
  templateUrl: './test-firma-visor.component.html',
  styleUrls: ['./test-firma-visor.component.css'],
})
export class TestFirmaVisorComponent implements OnInit {
  
  nuevoRegistro: FormGroup;
  
  constructor(
    private notificacionService: NotificacionService,
    private toastService: ToastService,
    private formBuilder: FormBuilder,
  ) {}

  ngOnInit() {
    this.crearFormGroups();
  }

  guardarDatos(){
    console.log('datos', this.nuevoRegistro.value)
    this.notificacionService.registrarFirmaDocumentoIntegrante(this.nuevoRegistro.value).subscribe(
      response => {    

        if (response.estado) {
          this.toastService.showSuccess(response.mensaje, "Éxito")
          this.limpiarCampos();
        } else
          this.toastService.showWarning(response.mensaje, "Advertencia")
      },
      err => {
        this.toastService.showError("Error de conexión", "Error");
        console.log('Error: ', err);
      }
    )
  }

  crearFormGroups() {
    this.nuevoRegistro = this.formBuilder.group({
      codigoDocumento: ['', Validators.required],
      codigoUsuario: ['', Validators.required],
      codigoEmpresa: ['', Validators.required],
      numOrden: ['', Validators.required],
      coordenadas: ['', Validators.required],
      fechaFirma: [moment(), Validators.required],
    })
  }

  limpiarCampos(){
    this.nuevoRegistro.reset({
      codigoDocumento: '',
      codigoUsuario: '',
      codigoEmpresa: '',
      numOrden: '',
      coordenadas: '',
      fechaFirma: moment()
    });
  }

}
