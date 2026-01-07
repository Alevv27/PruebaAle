import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { DomSanitizer, SafeUrl } from "@angular/platform-browser";
import { OperacionesService } from "app/services/softnet/operaciones.service";
import { UsuarioService } from "app/services/softnet/usuario.service";
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";
import { ToastService } from "app/shared/services/toast-service";
import { patterns } from "app/shared/util/patterns-util";

@Component({
    templateUrl: 'nuevo-grupo.component.html',
    styleUrls: ['nuevo-grupo.component.css']
})
export class NuevoGrupoComponent implements OnInit {
    urlIcono: string
    urlImagenBienvenida: string

    urlIconoSafe: SafeUrl
    urlImagenBienvenidaSafe: SafeUrl

    iconoFormat: string
    imagenBienvenidaFormat: string

    firstFormGroup: FormGroup;
    secondFormGroup: FormGroup;

    selectedTipoDocumento: any
    tipoDocumentos: any[]

    constructor(
        private sanitizer: DomSanitizer,
        private toastService: ToastService,
        private operacionesService: OperacionesService,
        private usuarioService: UsuarioService,
        private loader: AppLoaderService,
        private formBuilder: FormBuilder,
    ) { }

    ngOnInit() {
        this.crearFormGroups()
        this.loadTipoDocumentos();
    }

    private crearFormGroups() {
        this.firstFormGroup = this.formBuilder.group({
            ruc: new FormControl('', [Validators.required, Validators.pattern(patterns.crear_grupo.ruc)]),
            razonSocial: ['', Validators.required],
            nombreCorto: ['', Validators.required],
        })

        this.secondFormGroup = this.formBuilder.group({
            tipoDoc: [0, Validators.required],
            documento: new FormControl('', [Validators.required]),
            correo: new FormControl('', [Validators.required]),
            contrasenia: new FormControl('', [Validators.required, Validators.minLength(6)]),
            repContrasenia: new FormControl('', [Validators.required, Validators.minLength(6)]),
        })
    }

    private loadTipoDocumentos() {
        this.usuarioService.getListTipoDocumentos().subscribe(
            response => {
                if(response.estado) {
                    this.tipoDocumentos = response.listaTipoDocumentos;
                } else this.toastService.showError(response.mensaje)
            }, err => {
                this.toastService.showError('Error de conexión');
                console.error(err)
            }
        )
    }

    cargarIcono(files: FileList) {
        let file: File = files.item(0);
        
        if (file.type.search('image/') > -1) {
            let fileReader = new FileReader();
            fileReader.readAsDataURL(file);
            fileReader.onloadend = () => {
                let length : number = file.name.length; 
                this.iconoFormat = file.name.substring(length - 3, length);
                this.urlIcono = fileReader.result.toString();
                this.urlIconoSafe = this.sanitizer.bypassSecurityTrustUrl(this.urlIcono);
            }
        } else {
            this.toastService.showWarning('Debe subir una imagen en formato: .png o .jpg', 'Advertencia');
        }
    }

    cargarImagenBienvenida(files: FileList) {
        let file: File = files.item(0);

        if (file.type.search('image/') > -1) {
            let fileReader = new FileReader();
            fileReader.readAsDataURL(file);
            fileReader.onloadend = () => {
                let length : number = file.name.length; 
                this.imagenBienvenidaFormat = file.name.substring(length - 3, length);
                this.urlImagenBienvenida = fileReader.result.toString()
                this.urlImagenBienvenidaSafe = this.sanitizer.bypassSecurityTrustUrl(this.urlImagenBienvenida);
            }
        } else {
            this.toastService.showWarning('Debe subir una imagen en formato: .png o .jpg', 'Advertencia');
        }
    }

    guardarGrupo() {
        if(this.validarDatos()) {
            this.loader.open();

            let nuevoGrupoRequest = {
                ruc: this.firstFormGroup.controls['ruc'].value,
                razonSocial: this.firstFormGroup.controls['razonSocial'].value,
                nombreCorto: this.firstFormGroup.controls['nombreCorto'].value,
                iconoBase64: this.urlIcono.match(/.+;base64,(.+)/)[1],
                iconoFormato: this.iconoFormat,
                imagenBienvenidaBase64: this.urlImagenBienvenida.match(/.+;base64,(.+)/)[1],
                imagenBienvenidaFormato: this.imagenBienvenidaFormat,
                tipoDocumento: this.secondFormGroup.controls['tipoDoc'].value,
                documentoIdentidad: this.secondFormGroup.controls['documento'].value,
                password: this.secondFormGroup.controls['contrasenia'].value,
                correo: this.secondFormGroup.controls['correo'].value,
            }

            this.operacionesService.crearGrupo(nuevoGrupoRequest).subscribe(
                response => {
                    this.loader.close()
                    if(response.estado) {
                        this.limpiarCampos();
                        this.toastService.showSuccess(response.mensaje, 'Éxito')
                    } else {
                        this.toastService.showError(response.mensaje, 'Error')
                    }
                }, err => {
                    this.loader.close()
                    this.toastService.showError('Error de conexión', 'Error')
                    console.error('Error: ', err);
                }
            )
        }
    }

    private validarDatos() : boolean {
        if(this.firstFormGroup.valid && this.secondFormGroup.valid) {
            if(this.secondFormGroup.controls['contrasenia'].value == this.secondFormGroup.controls['repContrasenia'].value) {
                return true;
            } else this.toastService.showWarning('Las contraseñas no son iguales')
        } else this.toastService.showWarning('Algunos datos no son válidos');

        return false;
    }

    private limpiarCampos() {
        this.firstFormGroup.reset();
        this.secondFormGroup.reset();
        this.urlIcono = null;
        this.urlImagenBienvenida = null;
    }

}