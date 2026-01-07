import { Component, OnInit, Inject, OnDestroy, AfterViewInit } from "@angular/core";
import {
  MatDialog,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from "@angular/material/dialog";
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser";
import { FirmarHsmPopupComponent } from "app/views/procesos/pendiente/firmar-hsm-popup/firmar-hsm-popup.component";
import { PortalFirmaService } from "app/services/softnet/portal-firma.service";
import { LocalStoreService } from "app/shared/services/local-store.service";
import { language } from "app/shared/language/language.properties"
import { LoggerService } from "app/services/softnet/logger.service"

@Component({
  selector: "app-ver-documento",
  templateUrl: "./ver-documento.component.html",
  styleUrls: ["./ver-documento.component.css"],
})
export class VerDocumentoComponent implements OnInit, OnDestroy {
  languages = language

  pdfSrc = "";
  firma: any = {};
  codigoUsuario = 0;
  listaDocumentos: any[];
  parametroFirma: any = {};
  codigoEmpresa = 0;
  param: any = {};
  message=""
  configuracion: any = {}
  selectedEmpresa: any = {};
  urlSafe: SafeResourceUrl;
  rightMargin: number;

  functionFirmarListener
  functionLoadPdfComponentListener

  pdfReaderComponent

  enabledFirmar: boolean
  enabledPosicionarFirma: boolean

  showBottoms: boolean

  constructor(
    public sanitizer: DomSanitizer,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<VerDocumentoComponent>,
    private dialog: MatDialog,
    private portalFirmaService: PortalFirmaService,
    private localStorage: LocalStoreService,
    private log: LoggerService,
  ) {}

  ngOnInit(): void {
    this.selectedEmpresa = this.data.ruc
    this.codigoUsuario = this.data.codigoUsuario;
    this.codigoEmpresa = this.data.codigoEmpresa;

    this.log.debug(this.data.payload.contenido)
    
    const byteArray = new Uint8Array(
      atob(this.data.payload.contenido)
        .split("")
        .map((char) => char.charCodeAt(0))
    );
    this.pdfSrc = window.URL.createObjectURL(
      new Blob([byteArray], { type: "application/pdf" })
    );

    if(!this.data.notificacion) this.obtenerDatosPortalFirma()
    this.listaDocumentos = [];
    this.listaDocumentos.push(this.data.payload);
    
    this.functionFirmarListener = (e) => {
      this.open();
    }

    window.addEventListener('firma-confirm', this.functionFirmarListener);

    this.functionLoadPdfComponentListener = (e) => {
      this.loadPdfReaderComponent()
    }

    window.addEventListener('loaded-pdf-component', this.functionLoadPdfComponentListener);
  }

  close() {
    this.dialogRef.close(false);
  }

  ngOnDestroy() {
    window.removeEventListener('firma-confirm', this.functionFirmarListener);
    window.removeEventListener('cargar-documento', this.functionLoadPdfComponentListener);
  }

  loadPdfReaderComponent() {
    console.log('Obteniendo pdf reader component...')
    var frameComponent: any = document.getElementById('pdf-reader').firstElementChild;

    if(frameComponent) {
      this.pdfReaderComponent = frameComponent.contentWindow;
      this.showBottoms = true;
      this.enabledPosicionarFirma = true;
    }

    console.log(this.pdfReaderComponent)
  }

  firmar() {
    this.configuracion.numeroPagina = this.firma.numeroPagina
    this.configuracion.coordenadas = this.firma.coordenadas
    this.configuracion.posicionFirma = this.firma.posicionFirma
    this.configuracion.listaDocumentos = this.listaDocumentos
    let title = "Firma Digital";
    let dialogRef: MatDialogRef<any> = this.dialog.open(
      FirmarHsmPopupComponent,
      {
        width: "469px",
        disableClose: true,
        data: {
          title: title,
          visor: true,
          codigoNotificacion: this.data.codigoNotificacion,
          codigoDocumento: this.data.codigoDocumento,
          payload: this.parametroFirma,
          isApprover: this.data.isApprover || false,
          ruc: this.selectedEmpresa,
          empresa: this.data.selectedEmpresa,
          listaDocumentos: this.listaDocumentos,
          configuracion: this.configuracion,
          portalFirma: !this.data.notificacion
        },
      }
    );

    dialogRef.keydownEvents().subscribe((key) => {
      if (key.keyCode === 27) dialogRef.close();
    });

    dialogRef.afterClosed().subscribe((res) => {
      if (res) {
        this.dialogRef.close(true);
      }
    });
  }

  private obtenerDatosFirma() {
    var firma: any = JSON.parse(localStorage.getItem("firma"))
    this.firma.coordenadas = firma.coordenadas;
    this.firma.numeroPagina = firma.numeroPagina;
    this.firma.posicionFirma = firma.posicionFirma;
  }

  obtenerDatosPortalFirma() {
    this.portalFirmaService.listar(this.codigoEmpresa).subscribe((res) => {
      this.parametroFirma = res;
      this.configuracion = res;
    });
  }

  open() {
    var idioma: string = this.localStorage.getItem('idioma');
    this.obtenerDatosFirma();
    this.traducir(idioma)

    var mensaje = confirm(this.message);

    if (mensaje) {
      this.firmar()
    }
  }

  traducir(idioma) {
    switch (idioma) {

      case "es":
        this.message = "¿Esta seguro de la ubicación seleccionada para la firma?"
        break;
      case "pt":
        this.message = "Tem certeza do local selecionado para a assinatura?"
        break;
      case "en":
        this.message = "Are you sure of the location selected for the signature?"
        break;
      default:
        break;
    }
  }

  posicionarFirma() {
    this.pdfReaderComponent.ubicacion();
    this.enabledFirmar = true;
  }

}