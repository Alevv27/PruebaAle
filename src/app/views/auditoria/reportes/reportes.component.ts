import { LocalStoreService } from 'app/shared/services/local-store.service';
import { Component, OnInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { Subscription } from "rxjs";
import { AppLoaderService } from "../../../shared/services/app-loader/app-loader.service";
import { MediaObserver } from "@angular/flex-layout";
import { MatDialogRef, MatDialog } from "@angular/material/dialog";
import { MatSidenav } from "@angular/material/sidenav";
import { MatSnackBar } from "@angular/material/snack-bar";
import { AuditoriaService } from "../auditoria.service";
import { NotificacionService } from "../../../services/softnet/notificacion.service";
import { parametro } from "../../../shared/util/parametros";
import { ReporteService } from "app/services/softnet/reporte.service";
import { ProcesoDetallePopupComponent } from "app/views/procesos/component/proceso-detalle-popup/proceso-detalle-popup.component";
import { ColumnMode, SelectionType } from "@swimlane/ngx-datatable";
import { ToastService } from "app/shared/services/toast-service";
import { DescargarDocumentosComponent } from "app/views/procesos/component/descargar-documentos/descargar-documentos.component";
import { DownloadUtil } from "app/shared/util/download-util";
import { ReporteEliminarComponent } from './reportes-eliminar-popup/reporte-eliminar.component';
import { language } from "app/shared/language/language.properties"
import { TranslateService } from '@ngx-translate/core';
import { InfoPopupComponent } from 'app/views/utils/info-popup/info-popup.component';
import * as moment from 'moment';
import { TourGuideService } from "app/shared/services/tour-guide.service";
import { reportesGenerales } from "app/shared/language/traducciones.properties";

@Component({
  selector: "app-reportes",
  templateUrl: "./reportes.component.html",
  styleUrls: ["./reportes.component.css"],
})
export class ReportesComponent implements OnInit {
  languages = language
  ColumnMode = ColumnMode

  notificacionParametro = {
    codigoUsuario: 0,
    fechaInicio: moment().subtract(2, 'weeks'),
    fechaFin: moment(),
    codigoEmpresa: 0,
    estadoNotificacion: 0,
    busquedaAvanzada: false,
    idProceso: null,
    nombreProceso: null,
    nombreUsuarioRegistro: null,
    dniNombreIntegrante: null,
  };

  texto: string;
  idUsuario = 0;
  empresa:any={};
  
  notificacion: any[];
  empresas : any[];
  listaEstadoNotificacion = [
    { id: 1, nombre: "PENDIENTE" },
    { id: 3, nombre: "FINALIZADO" },
    { id: 4, nombre: "RECHAZADO" },
    { id: 5, nombre: "ELIMINADO"},
  ];
  ruc = "";
  selected = [];
  SelectionType = SelectionType;
  
  idEstadoNotificacion: any;
  currentEstadoNotificacion: any;
  
  selectedEmpresa : any;
  todaEmpresa : any;

  buscandoReporteSubscription: Subscription;
  buscandoReporte: boolean
  traduccion=reportesGenerales;

  constructor(
    public composeDialog: MatDialog,
    public translate: TranslateService,
    private reporteService: ReporteService,
    private notificacionService: NotificacionService,
    private loader: AppLoaderService,
    private dialog: MatDialog,
    private toastService: ToastService,
    private TourGuideService:TourGuideService,
    public localStorage: LocalStoreService,
  ) {}

  ngOnInit() {
    this.texto = "";
    this.idEstadoNotificacion = 3;

    this.todaEmpresa = {codigoEmpresa: 0};

    this.reporteService.obtenerSociedades().subscribe(
      response => {
        this.empresas = response
        
        if(this.empresas.length > 0) 
          this.selectedEmpresa = this.empresas[0]
        else
          this.selectedEmpresa = this.todaEmpresa;

        this.buscar();
      },
      err => {
        console.error('error: ', err)
      }
    )
  }

  buscar() {
    this.notificacionParametro.codigoEmpresa = this.selectedEmpresa ? this.selectedEmpresa.codigoEmpresa : 0;
    this.notificacionParametro.estadoNotificacion = this.idEstadoNotificacion;
    this.buscandoReporte = true;
    if(this.buscandoReporteSubscription) this.buscandoReporteSubscription.unsubscribe();
    this.buscandoReporteSubscription = this.reporteService.listarNotificacion(0, this.texto, this.notificacionParametro, this.selectedEmpresa.codigoEmpresa)
      .subscribe(
        response => {
          this.currentEstadoNotificacion = this.notificacionParametro.estadoNotificacion;
          this.notificacion = response.content;

          this.buscandoReporte = false;
        }, err => {
          this.toastService.showError('Error de conexión')
          this.buscandoReporte = false;
        });
  }

  openDetallesPopUp(row) {
    this.dialog.open(ProcesoDetallePopupComponent, {
      width: '96%',
      maxWidth: "98%",
      maxHeight: "98%",
      data: {
        titulo: "Información", 
        payload: row, 
        bandeja: true,
        viewCorreo: true, 
        disabledActions: this.currentEstadoNotificacion == 5,
        codigoNotificacion: row.codigoNotificacion,
        marcarRecepcion: false,
        marcarLectura: false,
        flagReporte: true
      }
    })
  }

  openEliminarNotificacion(row) {
    let dialogRef = this.dialog.open(ReporteEliminarComponent, {
      minWidth: '320px',
      data: {
        codigoNotificacion: row.codigoNotificacion,
      }
    });

    dialogRef.afterClosed().subscribe(
      eliminado => {
        if(eliminado) this.buscar();
      }        
    )
  }
    
  onSelect({ selected }) {
    this.selected.splice(0, this.selected.length);
    this.selected.push(...selected);
  }

  openMotivoRechazo(row) {
    this.dialog.open(InfoPopupComponent, {
      width: '400px',
      disableClose: true,
      data: {
        titulo: `Motivo de ${this.currentEstadoNotificacion == 4 ? 'Rechazo' : 'Eliminación'}`,
        mensaje: row.motivoCierre,
      }
    })
  }

  descargarExcel() {
    this.loader.open();   
    this.reporteService.descargarExcel(this.texto, this.notificacionParametro, this.selectedEmpresa.codigoEmpresa)
    .subscribe(p=> {
      DownloadUtil.downloadDateFile(p.body, "excel", DownloadUtil.EXCEL_EXTENSION);
      this.loader.close();
    });
  }

  descargarCSV() {
    this.loader.open();   
    this.reporteService.descargarCSV(this.texto, this.notificacionParametro, this.selectedEmpresa.codigoEmpresa)
    .subscribe(p => {
      DownloadUtil.downloadDateFile(p.body, "csv", DownloadUtil.CSV_EXTENSION);
      this.loader.close();
    });
  }

  descargar() {
    if(this.selected.length < 1) {
      this.toastService.showWarning("Debe seleccionar al menos una notificacion", "Advertencia");
      return;
    }

    let dialogRef: MatDialogRef<any> = this.dialog.open(
      DescargarDocumentosComponent,
      {
        width: "850px",
        height:"250px",
        disableClose: true,
        data: {      
          descarga: false,
        },
      }
    );

    dialogRef.keydownEvents().subscribe(key => {
      if(key.keyCode === 27) dialogRef.close();
    })
    
    dialogRef.afterClosed().subscribe((res) => {
      if(res){     
        this.loader.open();   
        this.notificacionService.descargarTodos(this.selected).subscribe(p=> {
          DownloadUtil.downloadDateFile(p.body, "_cargos", DownloadUtil.ZIP_EXTENSION);
          this.loader.close();
        });
      }

    });
  }

  limpiarFiltros() {
    this.notificacionParametro.idProceso = null;
    this.notificacionParametro.nombreProceso = null;
    this.notificacionParametro.nombreUsuarioRegistro = null;
    this.notificacionParametro.dniNombreIntegrante = null;
  }

  startTour() {
    this.guia();
    this.TourGuideService.startTour();
  }

  guia() {
    const idioma = this.localStorage.getItem('idioma');
    console.log(idioma);
    this.TourGuideService.buttonTranslate(idioma);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].busqueda}`, `${this.traduccion[idioma].desBusqueda}`, '#busqueda', 'bottom', 1);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].empresa}`, `${this.traduccion[idioma].desEmpresa}`, '#empresa', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].estado}`, `${this.traduccion[idioma].desEstado}`, '#estado', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].desde}`, `${this.traduccion[idioma].desDesde}`, '#desde', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].hasta}`, `${this.traduccion[idioma].desHasta}`, '#hasta', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].buscar}`, `${this.traduccion[idioma].desBuscar}`, '#buscar', 'bottom', 2);

    if (this.notificacion.length > 0) {
      this.TourGuideService.añadirPasos(`${this.traduccion[idioma].detalles}`, `${this.traduccion[idioma].desDetalles}`, '#detalles', 'left', 2);

      if (!this.notificacion[0].disabledEliminar && (this.currentEstadoNotificacion == 3 || this.currentEstadoNotificacion == 1)) {
        this.TourGuideService.añadirPasos(`${this.traduccion[idioma].eliminar}`, `${this.traduccion[idioma].desEliminar}`, '#eliminar', 'left', 2);
      }
      if (this.notificacion[0].disabledEliminar && (this.currentEstadoNotificacion == 4 || this.currentEstadoNotificacion == 5)) {
        this.TourGuideService.añadirPasos(`${this.traduccion[idioma].motivo}`, `${this.traduccion[idioma].desMotivo}`, '#motivo', 'left', 2);
      }
    }
    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].excel}`, `${this.traduccion[idioma].desExcel}`, '#excel', 'bottom', 2);

    if (this.currentEstadoNotificacion != 5) {
      this.TourGuideService.añadirPasos(`${this.traduccion[idioma].csv}`, `${this.traduccion[idioma].desCSV}`, '#csv', 'bottom', 2);

      this.TourGuideService.añadirPasos(`${this.traduccion[idioma].documentos}`, `${this.traduccion[idioma].desDocumentos}`, '#documentos', 'bottom', 3);

    } else {
      this.TourGuideService.añadirPasos(`${this.traduccion[idioma].csv}`, `${this.traduccion[idioma].desCSV}`, '#csv', 'bottom', 3);
    }
  }

}
