import { Component, Inject, OnInit } from "@angular/core";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { DomSanitizer } from "@angular/platform-browser";
import { language } from "app/shared/language/language.properties";
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";
import { ToastService } from "app/shared/services/toast-service";
import { FirmaUnloggedService } from "app/services/softnet/firma-unlogged.service";
import { environment } from "environments/environment";
import html2canvas from "html2canvas";
import { FirmaLoggedService } from "app/services/softnet/firma-logged.service";

@Component({
    templateUrl: './configuracion-firma-unlogged.component.html',
    styleUrls: [
        './configuracion-firma-unlogged.component.css', 
        '../../../procesos/pendiente/configuracion-firma/configuracion-firma.component.css',
        '../../../configuracion/profile-settings/profile-settings.component.css',
    ]
})
export class ConfiguracionFirmaUnloggedComponent implements OnInit {
    language = language

    selectedTabIndex: number;
    
    aprobacionOTP: boolean;

    empresas: any[]
    selectedEmpresa: any
    anularImagen: boolean
    anularImagenChanged: boolean

    cargandoImagenActual: boolean;
    existeImagenActual: boolean;
    imagenActualURL: any;

    imagenFirma: any;
    imagenFirmaBase64: any;

    firmaImagenUrl: any;
    imagenFormato: any;

    textoFirma: string;
    imagenFimaSource: any;

    test: boolean = !environment.production;
    estilos: any[] = [
        {
            fontFamily: 'Amsterdam Signature',
            fontSizePx: 100,
            padding: 5,
        },
        {
            fontFamily: 'Cristhyna Signature Free',
            fontSizePx: 100,
            padding: 5,
        },
        {
            fontFamily: 'Thunder Stone Script',
            fontSizePx: 100,
            padding: 5,
        },
        {
            fontFamily: 'Cherella Bold',
            fontSizePx: 100,
            padding: 5,
        },
        {
            fontFamily: 'The Ballpoint',
            fontSizePx: 100,
            padding: 5,
        },
    ]

    constructor(
        @Inject(MAT_DIALOG_DATA) public data,
        public dialogRef: MatDialogRef<ConfiguracionFirmaUnloggedComponent>,
        private sanatizer: DomSanitizer,
        private toastService: ToastService,
        private loaderService: AppLoaderService,
        private firmaUnloggedService: FirmaUnloggedService,
        private firmaLoggedService:FirmaLoggedService
    ) { }

    ngOnInit() {
        this.obtenerDatos();
        this.test = false;
    }
        
    guardarTipoAprobacion() {}

    changeAnularImagen(event) {
        this.anularImagenChanged = true;
    }

    anularImagenFirma() {
        this.loaderService.open();
            this.firmaUnloggedService.guardarEstadoConfiguracionImagenFirma(this.data.encrypt, false).subscribe(r => {
                if(r.estado) {
                    this.toastService.showSuccess(r.mensaje)
                    this.obtenerDatos();
                } else {
                    this.toastService.showError(r.mensaje)
                }
    
                this.loaderService.close();
            }, err => {
                this.loaderService.close();
                this.toastService.showError('No se pudo actualizar el estado de imagen')
        })
    }

    seleccionarFile(files: FileList) {
        let file: File = files.item(0);
        if (file.type.search('image/') > -1) {
            let fileReader: FileReader = new FileReader();
            fileReader.readAsDataURL(file);
            fileReader.onloadend = () => {
                this.imagenFormato = file.name.substring(file.name.length - 3, file.name.length);
                this.imagenFirmaBase64 = fileReader.result.toString();
                this.firmaImagenUrl = this.sanatizer.bypassSecurityTrustUrl(this.imagenFirmaBase64);
            }
        } else {
            this.toastService.showWarning('Subir un tipo de archivo válido: .png, .jpg', 'Advertencia');
            this.eliminarImgenFirma();
        }
    }

    guardarFileFirma() {
        if(this.imagenFirmaBase64) {
            let prefixIndex = this.imagenFirmaBase64.search('base64,') + 7;
            this.guardarFirma(this.imagenFirmaBase64.substring(prefixIndex, this.imagenFirmaBase64.length), this.imagenFormato);
        }
    }

    eliminarImgenFirma() {
        this.imagenFirma = null;
        this.firmaImagenUrl = null;
    }

    elegirEstiloFirma(estilo) {
        html2canvas(document.getElementById(estilo.fontFamily + '-' + this.estilos.indexOf(estilo)), {}).then(
            (canvas: HTMLCanvasElement) => {
              try {
                  this.imagenFimaSource = canvas.toDataURL('image/png')
                  if(!this.test) {
                    let prefix = 'data:image/xyz;base64,';
                    let base64 = this.imagenFimaSource;
                    base64 = base64.substring(prefix.length, base64.length);
                    this.guardarFirma(base64, 'png');
                  }
              } catch (error) {
                  console.error('then inside error: ', error)   
              }
          })
    }

    private guardarFirma(base64: string, formato: string) {
        this.loaderService.open();
        let body = {
            base64: base64,
            formato: formato,
        }

        this.firmaUnloggedService.guardarConfiguracionImagenFirma(this.data?.encrypt, body).subscribe(r => {
                if(r.estado) {
                    this.toastService.showSuccess(r.mensaje, 'Éxito');
                    this.obtenerDatos();
                    this.anularImagen = false;
                    this.selectedTabIndex = 0;
                } else {
                    this.toastService.showError(r.mensaje)
                }
    
                this.loaderService.close();
            }, err => {
                this.loaderService.close();
                this.toastService.showError("No se pudo actualizar la configuración de la firma")
        })
        
    }

    private obtenerDatos() {
        this.cargandoImagenActual = true;
            this.firmaUnloggedService.obtenerConfiguracionFirma(this.data?.encrypt).subscribe(r => {
                if(r.estado) {
                    // Cargando empresa actual
                    this.empresas = [r.empresa];
                    this.selectedEmpresa = this.empresas[0];
    
                    // Cargando imagen actual
                    this.existeImagenActual = !!r.config.imagenActual;
                    
                    if(this.existeImagenActual) 
                        this.imagenActualURL = `data:image/${r.config.formato};base64,` + r.config.imagenActual;
                }
    
                this.cargandoImagenActual = false;
            }, err => {
                this.toastService.showError('No se pudo obtener configuración de firma.')
                this.cargandoImagenActual = false;
                this.dialogRef.close();
            }
        )
    }
    
}