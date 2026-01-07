import { Component, ElementRef, Inject, OnInit, ViewChild } from "@angular/core";
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { LoadPDFScriptService } from "app/services/softnet/load-pdfscript.service";
import { LoggerService } from "app/services/softnet/logger.service";
import { NotificacionService } from "app/services/softnet/notificacion.service";
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";
import { ToastService } from "app/shared/services/toast-service";
import { DownloadUtil } from "app/shared/util/download-util";
import { environment } from "environments/environment";
import { NgxResizeHandleType } from "ngx-drag-resize";
import { FirmarMultipleDocumentoPopupComponent } from "../firmar-multiple-documento-popup/firmar-multiple-documento-popup.component";

export const FACTOR_VISOR_PDF = 0.8305439330543933;

@Component({
    selector: 'fima-multiple-documento',
    templateUrl: './firma-multiple-documento.component.html',
    styleUrls: [
        './firma-multiple-documento.component.css',
        '../../../publico/firma-sin-login/firma-unlogger-sin-configuracion/firma-unlogger-sin-configuracion.component.css',
        '../../../publico/firma-sin-login/firma-unlogger-sin-configuracion/firma-unlogger-sin-configuracion.component.scss',
        '../../../../../assets/styles/scss/utilities/_overflow.scss',
    ]
})
export class FirmaMutlipleDocumentoComponent implements OnInit {
    notificacion: any;
    usuario: any;
    documents: any[];
    empresa: any;
    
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

    // Variables de visor VPN
    numPagina: number = 1;

    @ViewChild("pdf_visor") divPdfVisor: ElementRef;
    
    positionFirmCodes : any = {
        primero: {codigo: 1, descripcion: 'Primero'},
        ultimo: {codigo: 2, descripcion: 'Último'},
        todasPaginas: {codigo: 3, descripcion: 'Todas las páginas'},
        pares: {codigo: 4, descripcion: 'Páginas pares'},
        impares: {codigo: 5, descripcion: 'Páginas impares'},
        actual: {codigo: 6, descripcion: 'Página actual'},
        personalizada: {codigo: 7, descripcion: 'Personalizada'}
    }
    
    readonly handleType = NgxResizeHandleType;

    constructor(
        private toastService: ToastService,
        private matDialog: MatDialog,
        private log: LoggerService,
        private loaderService: AppLoaderService,
        private cargarScript: LoadPDFScriptService,
        private notificacionService: NotificacionService,
        public matDialogRef: MatDialogRef<FirmaMutlipleDocumentoComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ) {}

    ngOnInit() {
        this.test = !environment.qa && !environment.production;

        this.documents = [...this.data.documentos].filter(d => { return d.nom_tipo_documento.toUpperCase() != 'ANEXO' });
        this.documents.map(d => { d.firmas = [] });

        this.empresa = this.data.empresa;

        this.log.debug(`Datos recibidos: documents.length=${this.documents.length}, empresa=${!!this.empresa}`)
        this.log.debugDir(this.documents);
        this.log.debugDir(this.empresa);

        this.log.debug('Data: ')
        this.log.debugDir(this.data);

        this.seleccionarPrimerDocumentoPDF();
    }

    seleccionarDocumento(document) {
        if(this.selectedDocument == document) return;
        this.log.debug(`Seleccionando el documento ${document.nombre_documento}`);
        this.log.debugDir(document);
        if(document.firmas?.length == 0) {
            this.log.debug(`Agregando variable firmas`)
            document.firmas = []
        }
        
        this.enabledFirmar = false;
        this.selectedDocument = document
        this.cargarDocument(document);
        this.numPagina = 1;
    }

    openClose(document) {
        document.collapsed = !document.collapsed
    }

    descargarDocumento(document) {
        //this.loaderService.open();

        /*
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
        */
    }

    eliminarFirma(document, firma) {
        this.log.debug(`Eliminando p: ${firma.pagina}, coor: ${firma.format}`)
        let firmas : any[] = document.firmas;
        let i : number = firmas.indexOf(firma);

        firmas.splice(i, 1);
    }

    firmarDocumentos() {
        if(this.validarFirmaDocumentos()) {
            let matDialogRef = this.matDialog.open(FirmarMultipleDocumentoPopupComponent, {
                disableClose: true,
                data: {
                    notificacion: this.data.notificacion,
                    empresa: this.empresa,
                    documentos: this.documents,
                    aprobador: this.data.aprobador,
                }
            });

            matDialogRef.afterClosed().subscribe(firmado => {
                if(firmado) this.matDialogRef.close(true)
            })
            /*
            let matDialogRef = this.matDialog.open(FirmaSinLogedPopup, {
                disableClose: true,
                data: {
                    encriptado: this.encriptado,
                    documentos: this.documents,
                    comentario: this.comentario,
                    aprobador: this.usuario.tipoUsuario == 8,
                    conConfiguracion: false,
                }
            })
            
            matDialogRef.afterClosed().subscribe(firmado => {
                if(firmado) {
                    this.firmados = true;
                    this.resultadoFirmaEventEmitter.emit({firmado: true, descripcion: 'Documentos firmados correctamente'});
                }
            })
            */
        }
    }

    private cargarDocument(document) {
        this.log.debug(`Cargando el documento: ${document?.nombre_documento}...`)
        this.cargandoDocumento = true;
        
        if(!document?.content) {
            // Obtener contenido del backend
            this.notificacionService.downloadDocument(document.cod_documento, true).subscribe(r => {
                if(r.estado) {
                    document.content = r.contenido;

                    this.cargarScript.carga(["pdfjs/build/pdf", "pdfjs/build/pdf.worker", "pdf_signature/pdf_configurar_firma"], document.content)

                    this.cargandoDocumento = false;
                }
            }, err => {
                this.log.error('Error al obtener contenido de documento: ', err)
            })
        } else {
            setTimeout(() => {
                this.log.debug(`Cargando documento cargado en memoria: ${document?.content?.length}`)
                
                this.cargarScript.carga(["pdfjs/build/pdf", "pdfjs/build/pdf.worker", "pdf_signature/pdf_configurar_firma"], document.content)

                this.cargandoDocumento = false;
            }, 1000)
        }
    }

    pdfReaderComponent: any
    showBottoms: boolean
    enabledPosicionarFirma: boolean
    enabledFirmar: boolean = false
    functionFirmarListener
    functionLoadPdfComponentListener
    totalPages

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
            
            if(d) this.seleccionarDocumento(d)
            else this.log.debug('No se encontró documento para seleccionar primero')
        } else {
            this.log.debug('No se encontró documentos')
        }
    }

    agregarFirmar(documento?: any) {
       // Obteniendo datos de posiciond de target de firma


       let initialWidthTarget = 170;
       let initialHeightTarget = 65;
       let initialLeftTarget = 290;
       let initialTopTarget = 50;

        // Guardar datos de la firma
        let newFirma = {
            pagina: this.numPagina,
            coordenadas: {
              posicion: {
                    x: initialLeftTarget,
                    y: initialTopTarget,
                },
                dimension: {
                    w: initialWidthTarget,
                    h: initialHeightTarget,
                },
                format: undefined,
            },
            ubicacion: this.positionFirmCodes.actual.codigo,
        }

        this.selectedDocument.firmas.push(newFirma);
        this.toastService.showInfo(`Se agregó una firma al documento ${documento?.name || ''}`)
        
        this.selectedFirma = newFirma
        setTimeout(() => {this.obtenerInfoFirma(documento, documento.firmas.indexOf(newFirma));}, 500)
        documento.collapsed = false;
    }

    posicionarFirma() {
        this.pdfReaderComponent.ubicacion();
        this.enabledFirmar = true;
    }

    private validarFirmaDocumentos() : boolean {
        return true;
    }

    selectUbicacion(firma) {
        this.log.debug(`Ubicacion seleccionada: ${firma.ubicacion}`)
        if(firma.ubicacion == this.positionFirmCodes.ultimo.codigo) {
            firma.pagina = this.totalPages;
        } else if(firma.ubicacion == this.positionFirmCodes.actual.codigo) {
            firma.pagina = this.numPagina;
        } else if(firma.ubicacion == this.positionFirmCodes.primero.codigo) {
            firma.pagina = 1;
        }

        this.log.debug(firma);
    }

    selectedFirma: any
    selectSignature(documento, firma) {
        this.log.debug(`Seleccionando la firma ${documento.firmas.indexOf(firma)} del documento ${documento.nombre_documento}`)

        let delay = 0;

        if(documento != this.selectedDocument) {
            this.seleccionarDocumento(documento);
            delay = 2000;
        }

        if(this.selectedFirma != firma) {
            this.selectedFirma = firma;

            if(this.numPagina != this.selectedFirma.pagina) {
                this.log.debug(`La página actual (${this.numPagina}) no es la misma que la de la firma seleccionada (${this.selectedFirma.pagina})`)

                setTimeout(() => {
                    let pag: string = "1";
                    if((firma.ubicacion == this.positionFirmCodes.primero.codigo) || (firma.ubicacion == this.positionFirmCodes.todasPaginas.codigo) || (firma.ubicacion == this.positionFirmCodes.impares.codigo)) {
                        pag = "1";
                    } else if(firma.ubicacion == this.positionFirmCodes.ultimo.codigo) {
                        pag = firma.pagina
                    } else if(firma.ubicacion == this.positionFirmCodes.pares.codigo) {
                        if(this.totalPages > 1) pag = "2"
                    } else if(firma.ubicacion == this.positionFirmCodes.actual.codigo || firma.ubicacion == this.positionFirmCodes.personalizada.codigo) {
                        pag = firma.pagina
                    }

                    var pageInput = <HTMLInputElement>document.getElementById('num');
                    pageInput.value = pag;
                    pageInput.dispatchEvent(new CustomEvent('change', {}));
                    this.numPagina = parseInt(pag);
                }, delay)
            }
        }
    }

    // Funciones visor VPN
    previousPage() {
        document.getElementById("prev-page").click();
        this.numPagina = parseInt((<HTMLInputElement>document.getElementById("num")).value);
    }

    nextPage() {
        document.getElementById("next-page").click();
        this.numPagina = parseInt((<HTMLInputElement>document.getElementById("num")).value);
    }

    loadPdf() {
        this.log.debug(`loadPdf()`)
        this.totalPages = parseInt(document.getElementById("pageci").innerText)
        document.getElementById("num").setAttribute("max", this.totalPages + "");
    }

    onChange(event) {
        let valor = parseInt(event.target.value);
        if(isNaN(valor)) {
          this.numPagina = 1;
        } else {
          this.numPagina = valor;
        }
      }
    
    reloadPdf() {
    }

    verificarConfiguracionFirma(document, indexFirma) : boolean {
        //this.log.debug(`Verificando configuracion para el documento ${document.nombre_documento} para firma ${indexFirma}`)
    
        let b = false;
        let ubicacion = document.firmas[indexFirma].ubicacion;
        let numPaginaFirma = document.firmas[indexFirma].pagina;
        
        //this.log.debug(`Ubicacion: ${ubicacion}, número de página firma: ${numPaginaFirma}`)

        b = ((ubicacion == this.positionFirmCodes.primero.codigo) && (this.numPagina == 1)) 
        || ((ubicacion == this.positionFirmCodes.todasPaginas.codigo)) 
        || ((ubicacion == this.positionFirmCodes.ultimo.codigo) && (this.numPagina == this.totalPages))
        || ((ubicacion == this.positionFirmCodes.pares.codigo) && ((this.numPagina % 2) == 0))
        || ((ubicacion == this.positionFirmCodes.impares.codigo) && ((this.numPagina % 2) != 0))
        || ((ubicacion == this.positionFirmCodes.actual.codigo) && (this.numPagina == numPaginaFirma))
        || ((ubicacion == this.positionFirmCodes.personalizada.codigo) && (this.numPagina == numPaginaFirma));

        return b;
    }

    obtenerInfoFirma(documento, j) {
        this.log.debug(`obtenerInfoFirma(${documento}, ${j})`)
        this.selectedFirma = documento.firmas[j];
        
        let htmlPdfVisor : HTMLDivElement = this.divPdfVisor.nativeElement;   
        let config = documento.firmas[j];
        let divFirma = document.getElementById('firma'+this.documents.indexOf(documento)+'-'+j);
        if (!divFirma) return;
        let divCanvas = document.getElementById('pdf_renderizado');
        let altura = divCanvas.clientHeight;
    
        let posicion = divFirma.getBoundingClientRect();
        config.coordenadas.dimension.h = posicion.height;
        config.coordenadas.dimension.w = posicion.width;
        config.coordenadas.posicion.x  = posicion.x - htmlPdfVisor.getBoundingClientRect().x;
        config.coordenadas.posicion.y = posicion.y - htmlPdfVisor.getBoundingClientRect().y;
        config.coordenadas.format = `1,${config.coordenadas.posicion.x * FACTOR_VISOR_PDF},${(altura - config.coordenadas.posicion.y) * FACTOR_VISOR_PDF},${(config.coordenadas.posicion.x + config.coordenadas.dimension.w) * FACTOR_VISOR_PDF},${(altura - (config.coordenadas.posicion.y + config.coordenadas.dimension.h)) * FACTOR_VISOR_PDF}`;
    
        this.log.debug(`(${config.coordenadas.posicion.x},${config.coordenadas.posicion.y},${(config.coordenadas.posicion.x + config.coordenadas.dimension.w)},${config.coordenadas.posicion.y + config.coordenadas.dimension.h}) Posicion: ${config.coordenadas}`);
    }

    obtenerHe(firma) {
        return `${firma.coordenadas.dimension.h}px`;
    }     
    
    obtenerWi(firma) {
        return `${firma.coordenadas.dimension.w}px`;
    }
    
    obtenerL(firma) {
        return `${firma.coordenadas.posicion.x}px`;
    }
    
    obtenerT(firma) {
        return `${firma.coordenadas.posicion.y}px`;
    }

    validaPaginaInput(event,firma){
        if(event.target.value>this.totalPages || event.target.value<1){
          this.toastService.showWarning("Ingrese pagina valida");
          firma.pagina=1;
          firma.ubicacion=this.positionFirmCodes.personalizada.codigo;
        }else{
          firma.num_pagina=parseInt(event.target.value);
        }   
    }
}