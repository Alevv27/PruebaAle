import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PortalFirmaService } from 'app/services/softnet/portal-firma.service';
import { ToastService } from 'app/shared/services/toast-service';
import { language } from "app/shared/language/language.properties"
import { LocalStoreService } from 'app/shared/services/local-store.service';
import { AppLoaderService } from 'app/shared/services/app-loader/app-loader.service';

@Component({
  selector: 'app-enviar-documento',
  templateUrl: './enviar-documento.component.html',
  styleUrls: ['./enviar-documento.component.css']
})
export class EnviarDocumentoComponent implements OnInit {
  loading: boolean = false;
  languages = language
  
  correos: string[]
  mensaje: string
  itemForm: FormGroup;
  maxCorreo: boolean = false;
  maxChar=300;
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<EnviarDocumentoComponent>,
    public localStorage: LocalStoreService,
    private fb: FormBuilder, 
    private portalFirmaService: PortalFirmaService, 
    private toastService: ToastService,
    private loaderService: AppLoaderService,
  ) {}

  ngOnInit() {
    this.buildItemForm()
  }

  agregarCorreo() {
    if(!this.correos) this.correos = []
    
    let correo = this.itemForm.value?.texto
    if(this.validarCorreo(correo)) {
      this.correos.push(correo)
      this.itemForm.controls['texto'].reset();
    }
    if(this.correos.length==5){
      this.maxCorreo=true;
    }
  }

  quitarCorreo(correo) {
    let i = this.correos.indexOf(correo)
    if(i > -1) this.correos.splice(i, 1);
    if(this.correos.length<5){
      this.maxCorreo=false;
    }
  }

  validEnvio() : boolean {
    return this.correos && this.correos.length > 0
  }

  submit() {
    this.loading = true;
    this.loaderService.open();

    this.portalFirmaService
      .enviarDocumento(this.data.codigoPrincipal, this.correos, this.itemForm.value.mensaje)
      .subscribe(
        (res) => {
          if (res.estado) {
            this.toastService.showSuccess(res.mensaje, "Éxito");
            this.dialogRef.close(true)
          } else this.toastService.showError(res.mensaje, "Error");
          this.loading = false;
          this.loaderService.close();
        }, err => {
          this.loading = false;
          this.loaderService.close();
          this.toastService.showError('Error de conexión')
        }
      )
  }

  private buildItemForm() {
    this.itemForm = this.fb.group({
      texto: ['', [Validators.required]],
      mensaje: ['', [Validators.maxLength(300)]]
    })
  }

  private validarCorreo(correo: string) : boolean {
    if(correo && correo.length > 0) {
      var repetido = false;

      for(let c of this.correos) {
        if(c == correo) {
          repetido = true;
          break;
        }
      }

      if(!repetido) {
        return true;
      } else this.toastService.showWarning('El correo ya fue agregado')
    } else this.toastService.showWarning('Correo vacio');
    
    return false;
  }

}
