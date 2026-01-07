import { Component, Inject, OnInit, ViewChild } from "@angular/core";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { DomSanitizer } from "@angular/platform-browser";
import { UsuarioService } from "app/services/softnet/usuario.service";
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";
import { ToastService } from "app/shared/services/toast-service";
import { SignaturePad } from "ngx-signaturepad";
import html2canvas from "html2canvas";
import { LocalStoreService } from "app/shared/services/local-store.service";
import { MenuService } from "app/services/softnet/menu.service";
import { ActivatedRoute } from "@angular/router";
import { language } from "app/shared/language/language.properties";
import { CertificadoService } from "app/services/softnet/certificado.service";

@Component({
    templateUrl: './configuracion-firma.component.html',
    styleUrls: ['./configuracion-firma.component.css', '../../../configuracion/profile-settings/profile-settings.component.css']
})
export class ConfiguracionFirmaComponent implements OnInit {
    imagenFirma: any;
    imagenFormato: string;
    imagenFirmaBase64: string;
    firmaImagenUrl: any;
    anularImagen: boolean = false;
    selectedTabIndex: number = 0;

    @ViewChild('signatureCanvas') signaturePad: SignaturePad;
    signaturePadOptions: any = {};

    //estilos firma - start
    // Test
    test: boolean;
    imagenFimaSource: any;

    textoFirma: string;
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
    //estilos firma - end

    coloresFirma: any[] = [
        {
            codigo: 0,
            valor: 'black'
        },
        {
            codigo: 1,
            valor: '#6a6ae0'
        },
        {
            codigo: 2,
            valor: '#e64949'
        },
    ]

    sliderValue: number;
    horizontalSlider: boolean;

    cargandoImagenActual: boolean;
    existeImagenActual: boolean;
    mensajeFirmaActual: string;
    imagenActualURL: any;

    // Variables de sociedades
    empresas: any[]
    selectedEmpresa: any

    language = language;

    // Aprobacion variables
    aprobacionOTP: boolean;

    constructor(
        public dialogRef: MatDialogRef<ConfiguracionFirmaComponent>,
        @Inject(MAT_DIALOG_DATA) public data,
        private sanatizer: DomSanitizer,
        private loaderService: AppLoaderService,
        private usuarioService: UsuarioService,
        private toastService: ToastService,
        public localStorage: LocalStoreService,
        private menuService: MenuService,
        private activatedRoute: ActivatedRoute,
        private certificadoService: CertificadoService,
    ) { }

    ngOnInit() {
        this.test = false;

        let canvasWidth: number = 600;
        let canvasHeight: number = 200;
        
        if (window.innerWidth < 600) {
            this.horizontalSlider = true;
        }
        
        this.signaturePadOptions = {
            'canvasWidth': canvasWidth,
            'canvasHeight': canvasHeight,
        }

        this.empresas = this.localStorage.getItem('sociedades');
        if (this.empresas && this.empresas.length > 0) {
          this.selectedEmpresa = this.empresas[0];
          this.evaluarURL();
          this.obtenerImagenActual();
        } else {
          this.menuService.obtenerSociedades().subscribe(
            response => {
              if(response.estado) {
                this.localStorage.setItem('sociedades', response.sociedades)
                this.empresas = response.sociedades;
                this.selectedEmpresa = this.empresas[0];
                this.evaluarURL();
                this.obtenerImagenActual();
              }
            }, err => {
              console.error('Error al obtener sociedades: ', err);
            }
          )
        }

        this.certificadoService.obtenerTipoAprobacion(false).subscribe(
            response => {
                if(response.estado) {
                    this.aprobacionOTP = response.valor == 1;
                }
            }, err => {
                console.error(err)
            }
        )
        // this.obtenerImagenActual();
    }

    private evaluarURL() {
        let codEmpresa = this.activatedRoute.snapshot.queryParams["codEmpresa"];
        if (codEmpresa) {
          for (let empresa of this.empresas)
            if (empresa.codigoEmpresa == codEmpresa) {
              this.selectedEmpresa = empresa;
              break;
            }
        }
      }

    obtenerImagenActual() {
        this.cargandoImagenActual = true;
        this.usuarioService.obtenerImagenFirmaActualPorEmpresa(this.selectedEmpresa.codigoEmpresa).subscribe(
            response => {
                this.cargandoImagenActual = false;

                if(response.estado) {
                    this.existeImagenActual = response.existe;
                    
                    if(response.existe) 
                        this.imagenActualURL = `data:image/${response.formato};base64,` 
                            + response.imagen;
                    else
                        this.mensajeFirmaActual = response.mensaje;
                } else {
                    this.mensajeFirmaActual = 'No se pudo obtener imagenes de firma';
                }
            }, err => {
                this.cargandoImagenActual = false;
                console.error('Error: ' + err);
                this.toastService.showError('Error de conexión', 'Error');
            }
        )
    }

    // Imagen local

    seleccionarFile(files: FileList) {
        let file: File = files.item(0);

        if (file.type.search('image/') > -1) {
            let fileReader: FileReader = new FileReader();
            fileReader.readAsDataURL(file);
            fileReader.onloadend = () => {
                this.imagenFormato = file.name.substring(file.name.length - 3, file.name.length);
                this.imagenFirmaBase64 = fileReader.result.toString();
                this.firmaImagenUrl = this.sanatizer.bypassSecurityTrustUrl(this.imagenFirmaBase64);

                console.log(this.imagenFirmaBase64.substr(0, 100));
            }
        } else {
            this.toastService.showWarning('Subir un tipo de archivo válido: .png, .jpg', 'Advertencia');
            this.eliminarImgenFirma();
        }
    }

    eliminarImgenFirma() {
        this.imagenFirma = null;
        this.firmaImagenUrl = null;
    }

    guardarFileFirma() {
        if(this.imagenFirmaBase64) {
            let prefixIndex = this.imagenFirmaBase64.search('base64,') + 7;
            this.guardarFirma(this.imagenFirmaBase64.substring(prefixIndex, this.imagenFirmaBase64.length), this.imagenFormato);
        }
    }

    // Firma dibujo
    cambiarGrosor() {
        this.signaturePad.set('minWidth', this.sliderValue / 10)
    }

    elegirColor(color) {
        this.signaturePad.set('penColor', color.valor);
    }

    guardarSignnet() {
        let prefix = 'data:image/xyz;base64,';
        let base64 = this.signaturePad.toDataURL();
        base64 = base64.substring(prefix.length, base64.length);
        this.guardarFirma(base64, 'png');
    }

    private guardarFirma(base64: string, formato: string) {
        this.loaderService.open();
        this.usuarioService.guardarImagenFirma({ base64: base64, formato: formato , codigoEmpresa: this.selectedEmpresa.codigoEmpresa}).subscribe(
            response => {
                this.loaderService.close();
                if (response.estado) {
                    this.toastService.showSuccess(response.mensaje, 'Éxito');
                    this.obtenerImagenActual();
                    this.anularImagen = false;
                    this.selectedTabIndex = 0;
                } else this.toastService.showError(response.mensaje, 'Error');
            }, err => {
                this.loaderService.close();
                this.toastService.showError('Error de conexión', 'Error');
                console.error('Error: ', err);
            }
        )
    }

    guardarEstiloFirma() {
        let prefix = 'data:image/xyz;base64,';
        let base64 = this.imagenFimaSource;
        base64 = base64.substring(prefix.length, base64.length);
        this.guardarFirma(base64, 'png');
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

    anularImagenFirma() {
        this.loaderService.open();
        this.usuarioService.anularImagenFirma({ codigoEmpresa: this.selectedEmpresa.codigoEmpresa}).subscribe(
            response => {
                this.loaderService.close();
                if (response.estado) {
                    this.toastService.showSuccess(response.mensaje, 'Éxito');
                    this.obtenerImagenActual();
                } else this.toastService.showError(response.mensaje, 'Error');
            }, err => {
                this.loaderService.close();
                this.toastService.showError('Error de conexión', 'Error');
                console.error('Error: ', err);
            }
        )
    }

    changeAnularImagen(event){
      this.anularImagen=event.checked
    }

    guardarTipoAprobacion() {
        this.certificadoService.modificarTipoAprobacion(this.aprobacionOTP ? 1 : 0).subscribe(
            response => {
                if(response.estado) {
                    if(!response.modificado)
                        this.toastService.showWarning(response.mensaje, 'Advertencia');
                    else
                        this.toastService.showSuccess(response.mensaje, 'Éxito')
                } else 
                    this.toastService.showError(response.mensaje, 'Error')
            }, err => {
                console.error(err);
                this.toastService.showError('No se pudo guardar los cambios. Intentelo más tarde', 'Error');
            }
        )
    }
}