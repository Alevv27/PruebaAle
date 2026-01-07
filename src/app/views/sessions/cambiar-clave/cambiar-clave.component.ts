import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { CambiarClaveRequest, LoginService } from "app/services/softnet/login.service";
import { ToastService } from "app/shared/services/toast-service";
import {language} from "app/shared/language/language.properties"
import { TranslateService } from '@ngx-translate/core';
import { LocalStoreService } from 'app/shared/services/local-store.service';
import { CustomValidators } from "./custom-validators";
@Component({
    templateUrl: './cambiar-clave.component.html',
    styleUrls: ["./cambiar-clave.component.css"],
})
export class CambiarClaveDialog implements OnInit {
    verPW=false;
    verAPW=false;
    verRPW=false;

    formGroup: FormGroup;

    progressBar: string;
    disabledCancel: boolean;
    disabledClose: boolean;
    languages = language
    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        public matDialogRef: MatDialogRef<CambiarClaveDialog>,
        private loginService: LoginService,
        private toastService: ToastService,
        public translate: TranslateService,
        private formBuilder:FormBuilder,
        private localStorage: LocalStoreService
    ) {
        let idioma: string = localStorage.getItem('idioma');
        if(idioma != null) this.translate.use(idioma);
     }

    ngOnInit() {
        this.disabledCancel = this.data.disabledCancel || false;
        this.disabledClose = this.data.disabledClose || false;
        this.progressBar = 'determinate';
        this.formGroup= this.buildForm();
    }

    buildForm() : FormGroup{
        return this.formBuilder.group(
          {
            antiguaClave: [this.data.antiguaClave || "", this.data.antiguaClaveRequerido ? Validators.required : Validators.nullValidator],
            clave: [
              '',
              Validators.compose([
                Validators.required,
                // verifica Si la contra tiene num--
                CustomValidators.patternValidator(/\d/, {
                  tieneNum: true
                }),
                // verifica Si la contra tiene alguna letra Mayuscula--
                CustomValidators.patternValidator(/[A-Z]/, {
                  tieneMayus: true
                }),
                // verifica Si la contra tiene alguna letra Minuscula--
                CustomValidators.patternValidator(/[a-z]/, {
                  tieneMinus: true
                }),
                // verifica Si la contra tiene algun caracter especial--
                CustomValidators.patternValidator(/[ !@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/,{
                    tieneCharEspe: true
                }),
                // verifica tamaño minimo--
                Validators.minLength(6),
                // verifica tamaño maximo--
                Validators.maxLength(12)
              ])
            ],
            repClave: [null, Validators.compose([Validators.required])]
          },
          {
            // Confirma Match entre clave y repClave
            validator: CustomValidators.passwordMatchValidator
          }
        );
      }

    submit() {
        this.progressBar = 'indeterminate';

            let cambiarClaveRequest: CambiarClaveRequest = new CambiarClaveRequest();
            cambiarClaveRequest.antiguaClave = this.formGroup.value.antiguaClave;
            cambiarClaveRequest.nuevaClave = this.formGroup.value.clave;

            this.loginService.cambiarClave(cambiarClaveRequest, this.data.antiguaClaveRequerido)
                .subscribe(
                    response => {
                        this.progressBar = 'determinate';

                        if (response.estado) {
                            this.toastService.showSuccess(response.mensaje, "Éxito");
                            this.matDialogRef.close(true);
                        } else {
                            this.toastService.showError(response.mensaje, "Error");
                        }
                    },
                    err => {
                        this.progressBar = 'determinate';

                        console.error("Error al cambiar contraseña: ", err)
                        this.toastService.showError("Error de conexión", "Error")
                    }
                )
        
    }

    validarClaves(): boolean {
        var valido: boolean = false
        const form = this.formGroup.value;

        valido = form.clave == form.repClave;

        if (!valido) this.toastService.showWarning("Las contraseñas no coinciden", "Error");

        return valido;
    }
    close() {
        this.matDialogRef.close(false);
    }

}