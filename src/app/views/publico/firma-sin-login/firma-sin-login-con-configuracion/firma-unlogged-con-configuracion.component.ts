import { Component, OnInit, Input, Output, EventEmitter} from '@angular/core';
import { Router } from '@angular/router';
import { ToastService } from 'app/shared/services/toast-service';
import { LoggerService } from 'app/services/softnet/logger.service';
import { FirmaUnloggedService } from 'app/services/softnet/firma-unlogged.service';
import { MatDialog } from '@angular/material/dialog';
import { ConfiguracionFirmaUnloggedComponent } from '../../components/configuracion-firma-unlogged/configuracion-firma-unlogged.component';
import { FirmaSinLogedPopup } from '../../components/firma-sin-loged-popup/firma-sin-loged-popup.component';
import { RechazarSinLoginComponent } from '../../components/rechazar-sin-login-popup/rechazar-sin-login-popup.component';
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";
import { DownloadUtil } from 'app/shared/util/download-util';
import { LoadPDFScriptService } from 'app/services/softnet/load-pdfscript.service';
import { NgxResizeHandleType } from 'ngx-drag-resize';

@Component({
    selector: 'firma-unlogged-con-configuracion',
    templateUrl: './firma-unlogged-con-configuracion.component.html',
    styleUrls: ['./firma-unlogged-con-configuracion.component.css']
})
export class FirmaUnloggedConConfiguracionComponent implements OnInit {

    @Input()
    notificacion: any;
    @Input()
    usuario: any;
    @Input()
    documents: any[]
    @Input()
    encriptado: string;

    listaDocumentoUsuario: any[]

    @Output('resultadoFirmaEvent')
    resultadoFirmaEventEmitter = new EventEmitter<any>();

    selectedDocument: any

    pdfSource: string = ''

    cargando: boolean;
    mensajeCarga: string;

    error: boolean
    mensajeError: string;

    test: boolean;

    cargandoDocumento: boolean;
    firmados: boolean;
    rechazado: boolean;

    flagVisor: boolean = true;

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

    enabledFirmar: boolean = false
    lposition: any;
    offset: any;

    cargandoComentarios: boolean;
    comentarios: any[];
    comentario: string;

    readonly handleType = NgxResizeHandleType;

    constructor(
        private cargarScript: LoadPDFScriptService,
        private firmaUnloggedService: FirmaUnloggedService,
        private toastService: ToastService,
        private matDialog: MatDialog,
        private router: Router,
        private log: LoggerService,
        private loaderService: AppLoaderService,
    ) {}

    ngOnInit() {
        this.insertarFirmasDocumento();
        this.seleccionarPrimerDocumentoPDF();
        this.cargarComentarios();
    }

    agregarFirma(document) {
        if(this.selectedDocument == document) return;
        if(document.firmas?.length == 0) document.firmas = []

        this.enabledFirmar = false;
        this.selectedDocument = document
        this.cargarDocument(document);
        this.numPagina = 1;
    }

    openClose(document) {
        document.collapsed = !document.collapsed
    }

    eliminarFirma(document, firma) {
        this.log.debug(`Eliminando p: ${firma.pagina}, coor: ${firma.format}`)
        let firmas : any[] = document.firmas;
        let i : number = firmas.indexOf(firma);

        firmas.splice(i, 1);
    }

    abrirConfiguracionFirma() {
        let matDialogRef = this.matDialog.open(ConfiguracionFirmaUnloggedComponent, {
            disableClose: true,
            data: {
                encrypt: this.encriptado,
            }
        })
    }

    firmarDocumentos(){
        let matDialogRef = this.matDialog.open(FirmaSinLogedPopup, {
            disableClose: true,
            data: {
                encriptado: this.encriptado,
                comentario: this.comentario,
                aprobador: this.usuario.tipoUsuario == 8,
                conConfiguracion: true,
            }
        })

        matDialogRef.afterClosed().subscribe(firmado => {
            if(firmado) {
                this.firmados = true;
                this.resultadoFirmaEventEmitter.emit({firmado: true, descripcion: 'Documentos firmados correctamente'});
            }
        }) 
    }

    rechazar() {
        let matDialofRef = this.matDialog.open(RechazarSinLoginComponent, {
            data: {
                encriptado: this.encriptado
            }
        })

        matDialofRef.afterClosed().subscribe(rechazado => {
            if(rechazado) {
                this.rechazado = true;
                this.resultadoFirmaEventEmitter.emit({rechazado: true, descripcion: 'Notificación rechazada correctamente'});
            }
        })
    }

    redirect() {
        this.router.navigateByUrl('/');
    }

    private cargarDocument(document) {
        this.log.debug(`Cargando el documento: ${document?.nombre_documento}...`)
        this.cargandoDocumento = true;
        if(!document?.content) {
            // Obtener contenido del backend
            this.firmaUnloggedService.obtenerDocumento(this.encriptado, document?.codEncriptado).subscribe(r => {
                if(r.estado) {
                    document.content = r.contenido;

                    const byteArray = new Uint8Array(
                        atob(document.content)
                          .split("")
                          .map((char) => char.charCodeAt(0))
                      );
                    this.pdfSource = window.URL.createObjectURL(
                        new Blob([byteArray], { type: "application/pdf" })
                    );

                    this.cargarScript.carga(["pdfjs/build/pdf","pdfjs/build/pdf.worker","pdf_signature/pdf_configurar_firma"],document.content)

                    this.cargandoDocumento = false;                       
                    
                }
            }, err => {
                this.log.error('Error al obtener contenido de documento: ', err)
            })
        } else {
            setTimeout(() => {
                this.log.debug(`Cargando documento cargado en memoria: ${document?.content?.length}`)
                const byteArray = new Uint8Array(
                    atob(document.content)
                      .split("")
                      .map((char) => char.charCodeAt(0))
                  );
                this.pdfSource = window.URL.createObjectURL(
                    new Blob([byteArray], { type: "application/pdf" })
                );
    
                this.cargarScript.carga(["pdfjs/build/pdf","pdfjs/build/pdf.worker","pdf_signature/pdf_configurar_firma"],document.content)

                this.cargandoDocumento = false;                 

            }, 1000)
        }

    }

    private seleccionarPrimerDocumentoPDF() {
        this.log.debug(this.documents)
        if(this.documents) {
            let d: any

            for(let documento of this.documents) {
                if(documento.nombre_documento.toLowerCase().search('.pdf') > -1 && documento.nom_tipo_documento.toLowerCase() != 'anexo') {
                    d = documento
                    break;
                }
            }
            
            if(d) this.agregarFirma(d)
            else this.log.debug('No se encontró documento para seleccionar primero')
        } else {
            this.log.debug('No se encontró documentos')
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

    descargarDocumento(document) {
        this.loaderService.open();

        this.firmaUnloggedService.descargarDocumentoSinLogin(this.encriptado, document?.codEncriptado).subscribe(r => {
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

    cargarComentarios() {
        this.cargandoComentarios = true;

        this.firmaUnloggedService.getComentarios(this.encriptado).subscribe(r => {
            this.cargandoComentarios = false;

            if(r.estado) {
                this.comentarios = r.comentarios;
            } else {
                this.toastService.showError(r.mensaje)
            }
        }, err => {
            this.cargandoComentarios = false;
            this.toastService.showError("Error de conexión")
        })
    }

    insertarFirmasDocumento(){
        this.firmaUnloggedService.getFirmaUsuarioByCodigoNotificacionUrl(this.encriptado).subscribe(response => {
            if(response.estado) {
                this.listaDocumentoUsuario = response.listaFirmaUsuarios;
                this.documents.forEach( document => {
                    if(document.firmas?.length == 0){
                        document.firmas = []
                    } 
                    this.listaDocumentoUsuario.forEach(firmaDocumento => {
                        if(document.codEncriptado == firmaDocumento.codEncriptado){
                            document.firmas.push(firmaDocumento);
                        }
                    });
                });
            } else {
                this.error = true;
                this.mensajeError = response.mensaje
            }
        })
    }

    selectedFirma: any
    selectSignature(documento, firma) {
        this.log.debug(`Seleccionando la firma ${documento.firmas.indexOf(firma)} del documento ${documento.nombre_documento}`)

        let delay = 0;
        if(documento != this.selectedDocument) {
            this.agregarFirma(documento);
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