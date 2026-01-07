import { Component, OnInit, Inject, ViewChild, ElementRef } from "@angular/core";
import { MatDialogRef, MAT_DIALOG_DATA, } from "@angular/material/dialog";
import { DomSanitizer } from "@angular/platform-browser";
import { TranslateService } from '@ngx-translate/core';
import { ConfiguracionFirmaUsuario } from "app/shared/models/ConfiguracionFirmaUsuario";
import { NgxResizeHandleType } from 'ngx-drag-resize';
import { ParametroService } from "app/services/softnet/parametro.service";
import { AppConfirmService } from "app/shared/services/app-confirm/app-confirm.service";
import { LoadPDFScriptService } from "app/services/softnet/load-pdfscript.service";
import { LoggerService } from "app/services/softnet/logger.service";
import { ToastService } from "app/shared/services/toast-service";

export const FACTOR_VISOR_PDF_VERTICAL = 0.8305439330543933;
export const FACTOR_VISOR_PDF_HORIZONTAL = 1.245341614906832;

@Component({
  selector    : 'app-configurar-firma',
  templateUrl : './configurar-firma.component.html',
  styleUrls   : ['./configurar-firma.component.css',
                './configurar-firma-theme.component.scss'],
})
export class ConfigurarFirmaComponent implements OnInit{
  rightMargin     : number;
  listaIntegrantes : any[] =[];
  bGuardar: boolean;
  listaFirmasTotales:  any[] = [];
  numPagina=1;
  totalPages= 1;
  readonly handleType = NgxResizeHandleType;

  cargandoDocumento: boolean

  positionFirmCodes : any = {
    primero: {codigo: 1, descripcion: 'Primero'},
    ultimo: {codigo: 2, descripcion: 'Último'},
    todasPaginas: {codigo: 3, descripcion: 'Todas las páginas'},
    pares: {codigo: 4, descripcion: 'Páginas pares'},
    impares: {codigo: 5, descripcion: 'Páginas impares'},
    actual: {codigo: 6, descripcion: 'Página actual'},
    personalizada: {codigo: 7, descripcion: 'Personalizada'}
  }

  constructor(
    private cargarScript: LoadPDFScriptService,
    public sanitizer: DomSanitizer,
    private log: LoggerService,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<ConfigurarFirmaComponent>,
    public translate: TranslateService,
    public appConfirmService: AppConfirmService,
    private toastService: ToastService) {
    this.cargarScript.carga(["pdfjs/build/pdf","pdfjs/build/pdf.worker","pdf_signature/pdf_configurar_firma"], this.data.payload.contenido)
  }

  ngOnInit() {
    this.cargandoDocumento = true;
    window.addEventListener('pdf-rendering', () => { this.cargandoDocumento = false })
    if(this.cargandoDocumento){
      setTimeout(() => {
        this.validarFirmantes(this.data.integrantes, this.data.firmas);  
      }, 500);
    }
  }

  onChange(event){
    let valor=parseInt(event.target.value);
    if(isNaN(valor)){
      this.numPagina=1;
    }else{
      this.numPagina=valor;
    }
  }

//VIPPINN
  validarFirmantes(listaIntegrante, listaFirmas){
        if(listaIntegrante==undefined || listaIntegrante.length==0 ){
          this.bGuardar=false;
        }else{    if(listaIntegrante.length>0){
          this.bGuardar=true;
        this.listaIntegrantes = listaIntegrante;
        for (const integrante of this.listaIntegrantes) {
          integrante.firmas = [];
        }
        for (const firma of listaFirmas) {
          this.listaFirmasTotales.push(firma);
        }
        if(this.listaFirmasTotales.length>0){
          let lista = [];
          for (const integrante of this.listaIntegrantes) {
              for ( const firma of this.listaFirmasTotales) {
                if(integrante.codigoUsuario==firma.codigo_usuario)
                {
                  integrante.firmas.push(firma);
                }
            } 
            lista.push(integrante);
          }
          this.listaIntegrantes=lista;
        }
      }
    }
  }


  nextPage() {
    this.guardarFirmaByPage();
    document.getElementById("next-page").click();
    this.numPagina= parseInt((<HTMLInputElement>document.getElementById("num")).value);
  }

  previousPage() {
    this.guardarFirmaByPage();
    document.getElementById("prev-page").click();
    this.numPagina= parseInt((<HTMLInputElement>document.getElementById("num")).value);
  }


  loadPdf() {     
    this.log.debug('loadPdf()')
    
    setTimeout(() => {
      this.totalPages = parseInt(document.getElementById("pageci").innerText)
      document.getElementById("num").setAttribute("max", this.totalPages + "");
    }, 500)
  }

  reloadPdf() {     
    this.guardarFirmaByPage();
    this.numPagina= 1;
  }

  verificarConfiguracionFirma(indexIntegrante, indexFirma): boolean {
    let b = false;
    let ubicacion = this.listaIntegrantes[indexIntegrante].firmas[indexFirma].ubicacion;
    let numPaginaFirma = this.listaIntegrantes[indexIntegrante].firmas[indexFirma].num_pagina;
    b = ((ubicacion == this.positionFirmCodes.primero.codigo) && (this.numPagina == 1)) 
    || ((ubicacion == this.positionFirmCodes.todasPaginas.codigo)) 
    || ((ubicacion == this.positionFirmCodes.ultimo.codigo) && (this.numPagina == this.totalPages))
    || ((ubicacion == this.positionFirmCodes.pares.codigo) && ((this.numPagina % 2) == 0))
    || ((ubicacion == this.positionFirmCodes.impares.codigo) && ((this.numPagina % 2) != 0))
    || ((ubicacion == this.positionFirmCodes.actual.codigo) && (this.numPagina == numPaginaFirma))
    || ((ubicacion == this.positionFirmCodes.personalizada.codigo) && (this.numPagina == numPaginaFirma));
    return b;
  }

  ubicacionSelector(index){  
    this.listaIntegrantes[index].expanded = true;
    let tamFirmas = this.listaIntegrantes[index].firmas.length + 1;
    let config = new ConfiguracionFirmaUsuario(this.listaIntegrantes[index].codigoUsuario,this.listaIntegrantes[index].nombres,this.data.payload.nombre_documento);
    config.nombre_firma = 'Firma '+tamFirmas;
    config.numero_firma = tamFirmas;
    config.ubicacion = this.data.listaUbicaciones[5].codigo;
    config.dimension_alto =65;
    config.dimension_ancho = 170;
    config.coordenada_x=290;
    config.coordenada_y=50;
    config.num_pagina=this.numPagina;
    this.listaIntegrantes[index].firmas.push(config);
    this.selectedFirma = config
        setTimeout(() => {this.obtenerInfoFirma(index,this.listaIntegrantes[index].firmas.indexOf(config));}, 500)
  }
  
  quitarFirma(index,j){
    this.appConfirmService.confirm({title: "Cancelar", message: `¿ Estás seguro de eliminar la firma ?`})
    .subscribe(res => {
      if (res) {
        this.listaIntegrantes[index].firmas.splice(j,1);
        let i=1;
        this.listaIntegrantes[index].firmas.forEach((usuario) => {

          usuario.nombre_firma='Firma '+i;
          usuario.numero_firma=i;
          i++;
        });
      }
    })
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
    return  firma.coordenada_y+'px';
  }

  @ViewChild("pdf_visor") divPdfVisor: ElementRef;
  @ViewChild("canvas_container") divCanvasContainer: ElementRef;
  @ViewChild("pdf_renderizado") divPdfRenderizado: ElementRef;
  obtenerInfoFirma(index,j) {    
    let htmlPdfVisor : HTMLDivElement = this.divPdfVisor.nativeElement;   
    let config = this.listaIntegrantes[index].firmas[j];
    let divFirma = document.getElementById('firma'+index+j);  
    if (!divFirma)
      return;
    let divCanvas = document.getElementById('pdf_renderizado');
    let altura = divCanvas.clientHeight;

    let relacionWH = divCanvas.clientWidth/divCanvas.clientHeight;
    let factorVisor = relacionWH <= 1 ? FACTOR_VISOR_PDF_VERTICAL : FACTOR_VISOR_PDF_HORIZONTAL;

    this.log.debug(`relacionWH: ${relacionWH}, factorVisor: ${factorVisor}`)

    let posicion = divFirma.getBoundingClientRect();
    config.dimension_alto = posicion.height;
    config.dimension_ancho = posicion.width;
    config.coordenada_x  = posicion.x - htmlPdfVisor.getBoundingClientRect().x;
    config.coordenada_y = posicion.y - htmlPdfVisor.getBoundingClientRect().y;
    config.coordenadas = `1,${config.coordenada_x * factorVisor},${(altura - config.coordenada_y) * factorVisor},${(config.coordenada_x + config.dimension_ancho) * factorVisor},${(altura - (config.coordenada_y + config.dimension_alto)) * factorVisor}`;
    this.log.debug(`(${config.coordenada_x},${config.coordenada_y},${(config.coordenada_x + config.dimension_ancho)},${config.coordenada_y + config.dimension_alto}) Posicion: ${config.coordenadas}`);
    this.selectedFirma=config;
  }

  cancelar(){
    this.appConfirmService.confirm({title: "Cancelar", message: `¿ Estás seguro de cancelar los cambios ?`})
    .subscribe(res => {
      if (res) {
        this.close();
      }
    })
  }

  guardarFirmaByPage(){
    let i=0;
    for (const integrante of this.listaIntegrantes) {
      if (integrante.firmas.length > 0) {
        let j=0;
        for (const firma of integrante.firmas) {
          this.obtenerInfoFirma(i,j);
          j++;
        }
      }
      i++;
    }
  }

  obtenerListadoDeFirmas(): ConfiguracionFirmaUsuario[] {
    let listadoFirmas = [];
    let i=0;
    for (const integrante of this.listaIntegrantes) {
      if (integrante.firmas.length > 0) {
        let j=0;
        for (const firma of integrante.firmas) {
          this.obtenerInfoFirma(i,j);
          listadoFirmas.push(firma);
          j++;
        }
      }
      i++;
    }
    return listadoFirmas;
  }

  async guardar(){
    let listaVacia= [];
    let listadoFirmas = await this.obtenerListadoDeFirmas();
    if(listadoFirmas.length > 0 ){
    // listadoFirmas.forEach(firmaConfig => {
    //   if(firmaConfig.ubicacion == this.positionFirmCodes.ultimo.codigo){
    //     firmaConfig.num_pagina = this.totalPages;
    //   }
    //   if(firmaConfig.ubicacion == this.positionFirmCodes.primero.codigo){
    //     firmaConfig.num_pagina = 1;
    //   }
    // });
    this.dialogRef.close(listadoFirmas);
    }else{
      if((this.data.firmas.length>0 && listadoFirmas.length==0) || listadoFirmas.length==0 )
        this.dialogRef.close(listaVacia)
      }
  }

  close() {
    this.dialogRef.close(false);
  }

  resizedMarginRight() {
    let width         = window.innerWidth;
    this.rightMargin  = 0.0003 * width * width - 0.306 * width + 181.82;
  }

  expand(integrante) {
    if(integrante.firmas?.length > 0) integrante.expanded = !integrante.expanded
  }



  selectedFirma: any
  selectSignature(firma) {
      if(this.selectedFirma != firma) {
          this.selectedFirma = firma;

          if(this.numPagina != this.selectedFirma.num_pagina) {
              this.log.debug(`La página actual (${this.numPagina}) no es la misma que la de la firma seleccionada (${this.selectedFirma.num_pagina})`)

              setTimeout(() => {
                  let pag: string = "1";
                  if((firma.ubicacion == this.positionFirmCodes.primero.codigo) || (firma.ubicacion == this.positionFirmCodes.todasPaginas.codigo) || (firma.ubicacion == this.positionFirmCodes.impares.codigo)) {
                      pag = "1";
                  } else if(firma.ubicacion == this.positionFirmCodes.ultimo.codigo) {
                      pag = firma.num_pagina
                  } else if(firma.ubicacion == this.positionFirmCodes.pares.codigo) {
                      if(this.totalPages > 1) pag = "2"
                  } else if(firma.ubicacion == this.positionFirmCodes.actual.codigo || firma.ubicacion == this.positionFirmCodes.personalizada.codigo) {
                      pag = firma.num_pagina
                  }

                  var pageInput = <HTMLInputElement>document.getElementById('num');
                  pageInput.value = pag;
                  pageInput.dispatchEvent(new CustomEvent('change', {}));
                  this.numPagina = parseInt(pag);
              }, 0)
          }
      }
  }
  selectUbicacion(firma) {    
    this.log.debug(`Ubicacion seleccionada: ${firma.ubicacion}`)
    if(firma.ubicacion == this.positionFirmCodes.ultimo.codigo) {
        firma.num_pagina = this.totalPages;
    } else if(firma.ubicacion == this.positionFirmCodes.actual.codigo) {
        firma.num_pagina = this.numPagina;
    } else if(firma.ubicacion == this.positionFirmCodes.primero.codigo) {
        firma.num_pagina = 1;
    }
  }
  
  validaPaginaInput(event,firma){
    if(event.target.value>this.totalPages || event.target.value<1){
      this.toastService.showWarning("Ingrese pagina valida");
      firma.num_pagina=1;
      firma.ubicacion=this.positionFirmCodes.personalizada.codigo;
    }else{
      firma.num_pagina=parseInt(event.target.value);
    }   
  }
}

  
