import { Component, OnInit, Inject} from '@angular/core';
import { ToastService } from 'app/shared/services/toast-service';
import { LoggerService } from 'app/services/softnet/logger.service';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { LoadPDFScriptService } from 'app/services/softnet/load-pdfscript.service';
import { NgxResizeHandleType } from 'ngx-drag-resize';
import { AppLoaderService } from 'app/shared/services/app-loader/app-loader.service';
import { DownloadUtil } from 'app/shared/util/download-util';
import { FirmaLoggedService } from 'app/services/softnet/firma-logged.service';
import { RechazarLoginComponent } from './rechazar-loged-popup/rechazar-loged-popup.component';
import { FirmaLogedPopup } from './firma-loged-popup/firma-loged-popup.component';

@Component({
    templateUrl : './firma-con-login.component.html',
    styleUrls   : ['./firma-con-login.component.css'],
  })
  export class FirmaConLoginComponent implements OnInit{
    documents: any[]
    selectedDocument: any
    notificacion: any;
    usuario: any;
    pdfSource: string = ''

    cargando: boolean;
    mensajeCarga: string;

    error: boolean
    mensajeError: string;
    
    cargandoDocumento: boolean;
    firmados: boolean;
    rechazado: boolean;
    listaDocumentoUsuario: any = [];

    documentosFirmados=false

    positionFirmCodes : any = {
        primero: {codigo: 1, descripcion: 'Primero'},
        ultimo: {codigo: 2, descripcion: 'Último'},
        todasPaginas: {codigo: 3, descripcion: 'Todas las páginas'},
        pares: {codigo: 4, descripcion: 'Páginas pares'},
        impares: {codigo: 5, descripcion: 'Páginas impares'},
        actual: {codigo: 6, descripcion: 'Página actual'},
        personalizada: {codigo: 7, descripcion: 'Personalizada'}
    }

    numPagina=1;
    totalPages= 1;

    cn=0;
    isApprover:boolean;
    flagReporte:boolean;

    readonly handleType = NgxResizeHandleType;


    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        public dialogRef: MatDialogRef<FirmaConLoginComponent>,
        private cargarScript: LoadPDFScriptService,
        private firmaUnloggedService: FirmaLoggedService,
        private toastService: ToastService,
        private matDialog: MatDialog,
        private log: LoggerService,
        private loaderService: AppLoaderService,
    ) {}


    ngOnInit() {           
        this.cn=this.data.cn;
        this.listaDocumentoUsuario = this.data.listaFirmaUsuarios
        this.documents = this.data.documentos
        this.documentosFirmados=this.data.firmado;
        this.isApprover=this.data.isApprover;
        this.flagReporte=this.data.flagReporte
        this.cargarDocument(this.documents[0]);
    }


    firmarDocumentos(){
        let matDialogRef = this.matDialog.open(FirmaLogedPopup, {
            disableClose: true,
            data: {
                cn: this.cn,
                isApprover:this.isApprover || false
            }
        })

        matDialogRef.afterClosed().subscribe(firmado => {
            if(firmado) {
                this.firmados = true;
                this.dialogRef.close(true);
            }
        }) 
    }

    rechazar() {
        let matDialofRef = this.matDialog.open(RechazarLoginComponent, {
            data: {
                cn: this.cn,
            }
        })

        matDialofRef.afterClosed().subscribe(rechazado => {
            if(rechazado) {
                this.rechazado = true;
                this.dialogRef.close(true);
            }
        })
    }

    private cargarDocument(document) {        
        this.log.debug(`Cargando el documento: ${document?.nombre_documento}...`)
        this.cargandoDocumento = true;

        if(this.selectedDocument == document){
            this.cargandoDocumento = false;
            return
         }
        this.selectedDocument = document

        if(!document?.content) {
            this.firmaUnloggedService.obtenerDocumento(document?.cod_notificacion,document?.cod_documento,this.data.marcarLectura).subscribe(r => {
                if(r.estado) {
                    document.content = r.contenido;
                    this.cargarScript.carga(["pdfjs/build/pdf","pdfjs/build/pdf.worker","pdf_signature/pdf_configurar_firma"],this.selectedDocument.content)
                    this.selectedDocument = document
                    this.cargandoDocumento = false;
                    
                }
            }, err => {
                this.log.error('Error al obtener contenido de documento: ', err)
            })
        } else {
            setTimeout(() => { 
                this.cargarScript.carga(["pdfjs/build/pdf","pdfjs/build/pdf.worker","pdf_signature/pdf_configurar_firma"],this.selectedDocument.content)
                this.cargandoDocumento = false; }, 1000
            );
        }

    }

    nextPage() {
        document.getElementById("next-page").click();
        this.numPagina= parseInt((<HTMLInputElement>document.getElementById("num")).value);
    }
    
    previousPage() {
        document.getElementById("prev-page").click();
        this.numPagina= parseInt((<HTMLInputElement>document.getElementById("num")).value);
    }

    loadPdf() {     
        this.totalPages=parseInt(document.getElementById("pageci").innerText)
        document.getElementById("num").setAttribute("max",this.totalPages+"");
    }
    
    reloadPdf() {     
        this.numPagina= 1;
    }

    onChange(event){
    let valor=parseInt(event.target.value);
        if(isNaN(valor)){
            this.numPagina=1;
        }else{
            this.numPagina=valor;
        }
    }

    obtenerHe(firma){
  
        return firma.dimension_alto+'px';
    }     
    
    obtenerWi(firma){ 
        return  firma.dimension_ancho+'px';
    }
    
    obtenerL(firma){
        return firma.coordenada_x+'px';
    }


    obtenerT(firma){
      return firma.coordenada_y+'px';
    }

    verificarConfiguracionFirma(document, indexFirma):boolean{
        let b = false;
        let ubicacion = document.firmas[indexFirma].codValorUbicacion;
        let numPaginaFirma = document.firmas[indexFirma].num_pagina;
        if ((ubicacion== this.positionFirmCodes.primero.codigo) && (this.numPagina ==1)) b=true;
        else if ((ubicacion== this.positionFirmCodes.ultimo.codigo) && (this.numPagina == this.totalPages)) b=true;
        else if ((ubicacion == this.positionFirmCodes.todasPaginas.codigo)) b=true;
        else if ((ubicacion == this.positionFirmCodes.pares.codigo) && ((this.numPagina%2) == 0)) b=true;
        else if ((ubicacion == this.positionFirmCodes.impares.codigo) && ((this.numPagina%2) != 0)) b=true;
        else if ((ubicacion == this.positionFirmCodes.actual.codigo ) && (this.numPagina == numPaginaFirma)) b=true;
        else if ((ubicacion == this.positionFirmCodes.personalizada.codigo) && (this.numPagina == numPaginaFirma)) b=true;


        return b;
    }

    close(){
        this.dialogRef.close();
    }

    descargarDocumento(document) {
        this.loaderService.open();

        this.firmaUnloggedService.descargarDocumento(document?.cod_notificacion,document?.cod_documento).subscribe(r => {
            if(r.estado) {
                DownloadUtil.downloadAnyFileBase64(r.content, document.nombre_documento);
            } else {
                this.toastService.showError(r.mensaje)
            }

            this.loaderService.close();
        }, err => {
            this.toastService.showError('Error de conexión')
            this.loaderService.close();
        })
    }

    openClose(document) {
        document.collapsed = !document.collapsed
    }

    selectedFirma: any
    selectSignature(documento, firma) {
        this.log.debug(`Seleccionando la firma ${documento.firmas.indexOf(firma)} del documento ${documento.nombre_documento}`)

        let delay = 0;
        if(documento != this.selectedDocument) {
            this.cargarDocument(documento);
            delay = 2000;
        }

        if(this.selectedFirma != firma) {
            this.selectedFirma = firma;

            if(this.numPagina != this.selectedFirma.num_pagina) {
                this.log.debug(`La página actual (${this.numPagina}) no es la misma que la de la firma seleccionada (${this.selectedFirma.num_pagina})`)

                setTimeout(() => {
                    let pag: string = "1";
                    if((firma.codValorUbicacion == this.positionFirmCodes.primero.codigo) || (firma.codValorUbicacion == this.positionFirmCodes.todasPaginas.codigo) || (firma.codValorUbicacion == this.positionFirmCodes.impares.codigo)) {
                        pag = "1";
                    } else if(firma.codValorUbicacion == this.positionFirmCodes.ultimo.codigo) {
                        pag = firma.num_pagina
                    } else if(firma.codValorUbicacion == this.positionFirmCodes.pares.codigo) {
                        if(this.totalPages > 1) pag = "2"
                    } else if(firma.codValorUbicacion == this.positionFirmCodes.actual.codigo || firma.codValorUbicacion == this.positionFirmCodes.personalizada.codigo) {
                        pag = firma.num_pagina
                    }

                    var pageInput = <HTMLInputElement>document.getElementById('num');
                    pageInput.value = pag;
                    pageInput.dispatchEvent(new CustomEvent('change', {}));
                    this.numPagina = parseInt(pag);
                }, delay)
            }
        }
    }

    obtenerInfoFirma(documento, j) {
        this.log.debug(`obtenerInfoFirma(${documento}, ${j})`)
        this.selectedFirma = documento.firmas[j];
    }

}