import { Component, OnInit } from '@angular/core';
import { FileUploader } from 'ng2-file-upload';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ToastService } from 'app/shared/services/toast-service';
import { UsuarioService } from 'app/services/softnet/usuario.service';
import { SignaturePad } from 'ngx-signaturepad/signature-pad';
import { AppLoaderService } from 'app/shared/services/app-loader/app-loader.service';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { LocalStoreService } from 'app/shared/services/local-store.service';
import html2canvas from "html2canvas";
import { TranslateService } from '@ngx-translate/core';
import {language} from "app/shared/language/language.properties"

@Component({
  selector: 'app-profile-settings',
  templateUrl: './profile-settings.component.html',
  styleUrls: ['./profile-settings.component.css']
})
export class ProfileSettingsComponent implements OnInit {
  public itemForm: FormGroup;
  public uploader: FileUploader = new FileUploader({ url: 'upload_url' });
  public hasBaseDropZoneOver: boolean = false;

  firmaImagenUrl: SafeUrl
  horizontalSlider: boolean;
  sliderValue: any;
  firmante: boolean;

  // Test
  test: boolean = true;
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
      fontFamily: 'MungSignature',
      fontSizePx: 100,
      padding: 5,
    },
    {
      fontFamily: 'Amsterdam Signature',
      fontSizePx: 100,
      padding: 5,
    },
  ]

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

  /*
  @ViewChild('signatureCanvas') signaturePad: SignaturePad;
  @ViewChild('signatureContainer') container: ElementRef;
  signaturePadOptions: any = {};

  @HostListener('window:resize', ['$event'])
  onResize(event) {
    this.horizontalSlider = window.innerWidth < 600;
    if(window.innerWidth < 600) {
      this.signaturePad.set('canvasWidth', 300);
      this.signaturePad.set('canvasHeight', 100);
    } else {
      this.signaturePad.set('canvasWidth', 600);
      this.signaturePad.set('canvasHeight', 200);
    }
  }
  */

  signaturePadOptions: Object = {};
  languages = language
  constructor(
    private fb: FormBuilder,    
    private toastService: ToastService,
    private usuarioService: UsuarioService,
    private loaderService: AppLoaderService,
    private sanatizer: DomSanitizer,
    public localStorage:LocalStoreService,
    public translate: TranslateService
  ) { 
    let idioma: string = localStorage.getItem('idioma');
    this.translate.use(idioma);
  }

  ngOnInit() {
    this.inicializar();
  }

  buildItemForm(item,datosComplementarios) {
    this.itemForm = this.fb.group({
      docId: [{value:item.documentoIdentidad || '',disabled:true}],
      documentoIdentidad: [item.documentoIdentidad],
      nombres: [item.nombres || ''],
      apellidos: [item.apellidos || ''],
      correo: [datosComplementarios.correo || ''],
      telefono: [item.telefono || ''],
      codigoUsuario: [item.codigoUsuario || 0],
      clave: [item.clave || ''],
      idTipoDocumento: [item.idTipoDocumento || 0],
      tipoEmpresa: [item.tipoEmpresa || 0],
      flagEliminado: [item.flagEliminado || 0],
      codigoRecuperacion: [item.codigoRecuperacion || 0],
      editPass: [item.editPass || 0]
    })
  }

  public fileOverBase(e: any): void {
    this.hasBaseDropZoneOver = e;
  }

  submit() {
    console.log(' dato',this.itemForm.value )
    this.usuarioService
      .updateDatos(this.itemForm.value )
      .subscribe((res)=>{
        if (res.estado) {
          this.inicializar();
          this.toastService.showSuccess(res.mensaje, "Éxito")
        } else {
          this.toastService.showError(res.mensaje, "Error")
        }
      });
  }

  inicializar(){
    this.usuarioService
    .getUsuarioDatos()
    .subscribe((res) => {
      this.buildItemForm(res.dato,res.datosComplementarios)
    });
  }

  resizePad(pad: SignaturePad) {
    //pad.set('canvasWidth', this.container.nativeElement.clientWidth)
  }

  drawComplete() {
    console.log('drawComplete');
  }

  drawStart() {
    console.log('begin drawing');
  }

  imagenFirma: any
  imagenFirmaBase64: string

  seleccionarFile(files: FileList) {
    let file : File = files.item(0);
    if(file.type.search('image/') > -1) {
      let fileReader : FileReader = new FileReader();
      fileReader.readAsDataURL(file);
      fileReader.onloadend = () => {
        this.imagenFirmaBase64 = fileReader.result.toString();
        this.firmaImagenUrl = this.sanatizer.bypassSecurityTrustUrl(this.imagenFirmaBase64);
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

  cambiarGrosor() {
    //this.signaturePad.set('minWidth', this.sliderValue / 10)
  }

  elegirColor(color) {
    //this.signaturePad.set('penColor', color.valor);
  }

  guardarFileFirma() {
    let prefixIndex = this.imagenFirmaBase64.search('base64,') + 7;
    this.guardarFirma(this.imagenFirmaBase64.substring(prefixIndex, this.imagenFirmaBase64.length));
  }

/*
  guardarSignnet() {
    let prefix = 'data:image/xyz;base64,';
    let base64 = this.signaturePad.toDataURL();
    base64 = base64.substring(prefix.length, base64.length);
    this.guardarFirma(base64);
  }
*/

  private guardarFirma(base64 : string) {
    this.loaderService.open();
    this.usuarioService.guardarImagenFirma({ base64: base64 }).subscribe(
      response => {
        this.loaderService.close();
        if(response.estado) this.toastService.showSuccess(response.mensaje, 'Éxito');
        else this.toastService.showError(response.mensaje, 'Error');
      }, err => {
        this.loaderService.close();
        this.toastService.showError('Error de conexión', 'Error');
        console.error('Error: ', err);
      }
    )
  }

  elegirEstiloFirma(estilo) {
    html2canvas(document.getElementById(estilo.fontFamily + '-' + this.estilos.indexOf(estilo)), {}).then(
      (canvas: HTMLCanvasElement) => {
        try {
            this.imagenFimaSource = canvas.toDataURL('image/png')
            console.log(this.imagenFimaSource.substring(0, 100));    
        } catch (error) {
            console.error('then inside error: ', error)   
        }
    })
  }

}
