import { Component, ElementRef, Inject, OnInit, ViewChild } from "@angular/core";
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { LoadPDFScriptService } from "app/services/softnet/load-pdfscript.service";
import { LoggerService } from "app/services/softnet/logger.service";
import { NotificacionService } from "app/services/softnet/notificacion.service";
import { PortalFirmaService } from "app/services/softnet/portal-firma.service";
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";
import { ToastService } from "app/shared/services/toast-service";
import { environment } from "environments/environment";
import { NgxResizeHandleType } from "ngx-drag-resize";
import { FirmarMultipleDocumentoPopupComponent } from "../firmar-multiple-documento-popup/firmar-multiple-documento-popup.component";
import * as pdf from "assets/pdfjs/build/pdf.js"
pdf.GlobalWorkerOptions.workerSrc = "assets/pdfjs/build/pdf.worker.js";

export const FACTOR_VISOR_PDF_VERTICAL = 0.8305439330543933;
export const FACTOR_VISOR_PDF_HORIZONTAL = 1.245341614906832;

@Component({
    selector: 'fima-multiple-documento-pf',
    templateUrl: './firma-multiple-documento-pf.component.html',
    styleUrls: [
        './firma-multiple-documento-pf.component.css',
        '../../../publico/firma-sin-login/firma-unlogger-sin-configuracion/firma-unlogger-sin-configuracion.component.css',
        '../../../publico/firma-sin-login/firma-unlogger-sin-configuracion/firma-unlogger-sin-configuracion.component.scss',
        '../../../../../assets/styles/scss/utilities/_overflow.scss',
    ]
})
export class FirmaMutlipleDocumentoPFComponent implements OnInit {

    notificacion: any;
    usuario: any;
    documents: any[];
    empresa: any;
    horizontal: boolean = false;   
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
    totalPages: number = 1;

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

    //variables PORTAL FIRMA 
    codigoUsuario = 0;

    codigoEmpresa = 0;

    selectedEmpresa: any = {};

    parametroFirma: any = {};

    configuracion: any = {}
      

    constructor(
        private toastService: ToastService,
        private matDialog: MatDialog,
        private log: LoggerService,
        private loaderService: AppLoaderService,
        private cargarScript: LoadPDFScriptService,
        private notificacionService: NotificacionService,
        public matDialogRef: MatDialogRef<FirmaMutlipleDocumentoPFComponent>,
        private portalFirmaService: PortalFirmaService,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ) {}

    ngOnInit() {
        this.test = !environment.qa && !environment.production;
        this.documents = [...this.data.documentos].filter(d => { return d.nom_tipo_documento.toUpperCase() != 'ANEXO' });
        this.documents.map(d => { d.firmas = [] });
        this.selectedEmpresa = this.data.ruc
        this.codigoUsuario = this.data.codigoUsuario;
        this.codigoEmpresa = this.data.codigoEmpresa;
        this.seleccionarPrimerDocumentoPDF();
    }

    obtenerDatosPortalFirma() {
        this.portalFirmaService.listar(this.codigoEmpresa).subscribe((res) => {
          this.parametroFirma = res;
          this.configuracion = res;
        });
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

    firmar() {
        let matDialogRef = this.matDialog.open(FirmarMultipleDocumentoPopupComponent, {
            disableClose: true,
            data: {
                empresa: this.data.selectedEmpresa,
                documentos: this.documents,
                aprobador: this.data.isApprover || false,
                portalFirma: !this.data.codigoNotificacion
            }
        });

        matDialogRef.afterClosed().subscribe(firmado => {
            if (firmado) this.matDialogRef.close(true)
        })

    }

    private cargarDocument(document) {

        this.log.debug(`Cargando el documento: ${document?.nombre_documento}...`)
        if(this.selectedDocument == document){
            this.cargandoDocumento = false;
            return
         }
        if(document.firmas?.length == 0) document.firmas = []
        
        this.selectedDocument = document
        this.cargandoDocumento = true;

        this.render();
        setTimeout(() => {
            this.cargandoDocumento = false;
            this.loadPdf();
        }, 1000)
    }


    private seleccionarPrimerDocumentoPDF() {
        this.log.debug(this.documents)
        if(this.documents) {
            let d: any

               for(let documento of this.documents) {
                if(documento.nombre_archivo.toLowerCase().search('.pdf') > -1 && documento.nom_tipo_documento.toLowerCase() != 'anexo') {
                    d = documento
                    break;
                }
            }
            
            if(d) this.cargarDocument(d)
            else this.log.debug('No se encontró documento para seleccionar primero')
        } else {
            this.log.debug('No se encontró documentos')
        }
    }

    agregarFirmar(documento?: any) {
       // Obteniendo datos de posiciond de target de firma
       let initialHeightTarget = this.data.configuracion.dimensionAlto;
       let initialWidthTarget = this.data.configuracion.dimensionAncho;;
       let initialLeftTarget = 290;
       let initialTopTarget = 50;

       let numeroFirma = documento?.firmas.length;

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
            numero: numeroFirma
        }
        this.selectedDocument.cantPaginas=this.totalPages;
        this.selectedDocument.firmas.push(newFirma);
        this.toastService.showInfo(`Se agregó una firma al documento ${documento?.name || ''}`)
        
        this.selectedFirma = newFirma
        setTimeout(() => {this.obtenerInfoFirma(documento, documento.firmas.indexOf(newFirma));}, 500)
        documento.collapsed = false;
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
        this.log.debug(`Seleccionando la firma ${documento.firmas.indexOf(firma)} del documento ${documento.nombre_archivo}`)

        let delay = 0;

        if(documento != this.selectedDocument) {
            this.cargarDocument(documento);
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


    //Funciones visor
    render(){
        const loadingTask = pdf.getDocument({ data: atob(this.selectedDocument?.contenido) });
        loadingTask.promise.then((pdf) => {
        pdf.getPage(this.numPagina).then((page) => {

            var scale = 1.2;
            var viewport = page.getViewport({ scale: scale });
            var canvas: any = document.getElementById('pdf_renderizado');
            var context = canvas.getContext('2d');
            
            canvas.height = viewport.height;
            canvas.width = viewport.width;
            var renderContext = {
            canvasContext: context,
            viewport: viewport
            };
            this.horizontal = canvas.height < canvas.width;

            var renderTask = page.render(renderContext);
            renderTask.promise.then(function () {
            document.getElementById('pageci').textContent = pdf.numPages;
            });
        });
        });
    }

    onChange(event){
        let valor=parseInt(event.target.value);
        if(isNaN(valor) || valor>this.totalPages){
        this.numPagina=1;
        this.render();
        event.target.value=this.numPagina;
        }else{
        this.numPagina=valor;
        this.render();
        }
    }

    nextPage() {
        if (this.numPagina >= this.totalPages) {
        return;
        }
        this.numPagina++;
        this.render();
        (<HTMLInputElement>document.getElementById('num')).value = this.numPagina+'';
    }

    previousPage() {
        if (this.numPagina <= 1) {
        return;
        }
        this.numPagina--;
        this.render();
        (<HTMLInputElement>document.getElementById('num')).value = this.numPagina+'';
    }


    loadPdf() {     
        this.totalPages = parseInt(document.getElementById('pageci').textContent)
        document.getElementById("num").setAttribute("max", this.totalPages + "");
    }

    verificarConfiguracionFirma(document, indexFirma) : boolean {
        //this.log.debug(`Verificando configuracion para el documento ${document.nombre_archivo} para firma ${indexFirma}`)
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

    canvasClick(event: MouseEvent) {
        const documento = this.selectedDocument;
        this.obtenerInfoFirma(documento, this.selectedFirma?.numero , event.offsetX, event.offsetY);
    }
    
    obtenerInfoFirma(documento, j,  posicionX?: number, posicionY?: number) {
        this.log.debug(`obtenerInfoFirma(${documento}, ${j})`)
        this.selectedFirma = documento.firmas[j];
        
        let htmlPdfVisor : HTMLDivElement = this.divPdfVisor.nativeElement;   
        let config = documento.firmas[j];
        let divFirma = document.getElementById('firma'+this.documents.indexOf(documento)+'-'+j);
        if (!divFirma) return;
        let divCanvas = document.getElementById('pdf_renderizado');
        let altura = divCanvas.clientHeight;
        let anchura = divCanvas.clientWidth;

        let relacionWH = divCanvas.clientWidth/divCanvas.clientHeight;
        let factorVisor = altura < anchura ? FACTOR_VISOR_PDF_VERTICAL : (relacionWH <= 1 ? FACTOR_VISOR_PDF_VERTICAL : FACTOR_VISOR_PDF_HORIZONTAL);
        this.log.debug(`relacionWH: ${relacionWH}, factorVisor: ${factorVisor}`)
        
        let posicion = divFirma.getBoundingClientRect();
        config.coordenadas.dimension.h = posicion.height;
        config.coordenadas.dimension.w = posicion.width;
        let offsetX = htmlPdfVisor.getBoundingClientRect().x;
        let offsetY = htmlPdfVisor.getBoundingClientRect().y;

        let left = posicionX ? posicionX : (posicion.x - offsetX);
        let top = posicionY ? posicionY : (posicion.y - offsetY);
       
        if(left + config.coordenadas.dimension.w > anchura) {
            left = anchura - config.coordenadas.dimension.w
        }

        if (top + config.coordenadas.dimension.h > altura) {
            top = altura - config.coordenadas.dimension.h;
        }
        
        config.coordenadas.posicion.x = left;
        config.coordenadas.posicion.y = top;
        
        config.coordenadas.format = `1,${config.coordenadas.posicion.x * factorVisor},${(altura - config.coordenadas.posicion.y) * factorVisor},${(config.coordenadas.posicion.x + config.coordenadas.dimension.w) * factorVisor},${(altura - (config.coordenadas.posicion.y + config.coordenadas.dimension.h)) * factorVisor}`;
        this.log.debug(`(${config.coordenadas.posicion.x},${config.coordenadas.posicion.y},${(config.coordenadas.posicion.x + config.coordenadas.dimension.w)},${config.coordenadas.posicion.y + config.coordenadas.dimension.h}) Posicion: ${config.coordenadas}`);
        this.selectedFirma = documento.firmas[j];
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