import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormBuilder, Validators, FormGroup, FormControl } from '@angular/forms';
import {language} from "app/shared/language/language.properties"
import { TranslateService } from '@ngx-translate/core';
import { LocalStoreService } from 'app/shared/services/local-store.service';
import { ToastService } from 'app/shared/services/toast-service';
import { AppLoaderService } from 'app/shared/services/app-loader/app-loader.service';
import { ClienteService } from 'app/services/softnet/cliente.service';
@Component({
  selector: 'app-empresa-proveedor-popup',
  templateUrl: './empresa-proveedor-popup.component.html',
  styleUrls: ['./empresa-proveedor-popup.component.css'],
})
export class EmpresaProveedorPopupComponent implements OnInit {
  languages = language
  itemForm: FormGroup;
  isNew: boolean;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<EmpresaProveedorPopupComponent>,
    private formBuilder: FormBuilder,
    private toastService: ToastService,
    private loader: AppLoaderService,
    private clienteService: ClienteService,
    public translate: TranslateService,
    public localStorage: LocalStoreService
  ) {}

  ngOnInit() {
    this.isNew = this.data.isNew

    this.buildItemForm(this.data.payload)
  }

  buildItemForm(item) {
    this.itemForm = this.formBuilder.group({
      ruc: new FormControl(
        {value: item.ruc || '', disabled: !this.isNew}, 
        [
          Validators.min(10000000000),
          Validators.max(99999999999),
          Validators.required
        ]
      ),
      razonSocial: [item.razonSocial || ''],
      direccion: [item.direccion || ''],
      telefono: [item.telefono || '']
    })
  }

  submit() {
    const res = {...this.itemForm.value};
    const empresa = {...this.data.payload};

    if (res) {
      this.loader.open();
      if (this.isNew) {
        this.clienteService.insert(res).subscribe(
          response => {
            this.loader.close()
            if(response.estado) {
              this.toastService.showSuccess(response.mensaje, "Éxito")
              this.dialogRef.close(true)
            } else
              this.toastService.showError(response.mensaje, "Error")
          }, 
          err => {
            this.loader.close()
            this.toastService.showError("Error de conexión", "Error")
            console.log("Error al crear empresa externa: ", err)
          }
        )
      } else {
        empresa.razonSocial = res.razonSocial
        empresa.direccion = res.direccion
        empresa.telefono = res.telefono

        this.clienteService.update(empresa).subscribe(
          response => {
            this.loader.close();
            
            if(response.estado) {
              this.toastService.showSuccess(response.mensaje, "Éxito")
              this.dialogRef.close(true)
            } else
              this.toastService.showError(response.mensaje, "Error")
          },
          err => {
            this.loader.close();
            console.error("Error al modificar empresa externa: ", err)
          }
        );
      }  
    }
  }

}
