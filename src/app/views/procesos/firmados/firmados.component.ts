import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { NotificacionService } from '../../../services/softnet/notificacion.service';
import { parametro } from "../../../shared/util/parametros";
import { ProcesoDetallePopupComponent } from '../component/proceso-detalle-popup/proceso-detalle-popup.component';
import { AppLoaderService } from 'app/shared/services/app-loader/app-loader.service';
import { DescargarDocumentosComponent } from '../component/descargar-documentos/descargar-documentos.component';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { ToastService } from 'app/shared/services/toast-service';
import { ColumnMode, SelectionType } from '@swimlane/ngx-datatable';
import { VerDocumentoPopupComponent } from '../component/ver-documento-popup/ver-documento-popup.component';
import { HostListener } from "@angular/core";
import { DownloadUtil } from 'app/shared/util/download-util';
import { LocalStoreService } from 'app/shared/services/local-store.service';
import { MenuService } from 'app/services/softnet/menu.service';
import { language } from "app/shared/language/language.properties"
import { TranslateService } from '@ngx-translate/core';
import { ESTADOS_NOTIFICACION } from 'assets/constantes/parametros.constantes';
import { EnviarDocumentoComponent } from 'app/views/portal-firmas/documentos-firmados/enviar-documento/enviar-documento.component';
import { CompartirComponent } from './compartir/compartir.component';
import { ComentariosComponent } from '../pendiente/comentarios/comentarios.component';
import { TourGuideService } from "app/shared/services/tour-guide.service";
import { firmados } from 'app/shared/language/traducciones.properties';

const ELEMENT_DATA: PeriodicElement[] = [];
export interface PeriodicElement {
  name: string;
  position: number;
  weight: number;
  symbol: string;
  codigoNotificacion: number;
}
@Component({
  selector: 'app-firmados',
  templateUrl: './firmados.component.html',
  styleUrls: ['./firmados.component.css'],
})
export class FirmadosComponent implements OnInit {
  languages = language

  notificacionParametro = {
    codigoUsuario: 0,
    fechaInicio: new Date(new Date().getTime() - 14 * 24 * 60 * 60 * 1000),
    fechaFin: new Date(),
    codigoEmpresa: 0,
    estadoNotificacion: 0
  }

  scrHeight: number;
  scrWidth: number;
  @HostListener('window:resize', ['$event'])
  getScreenSize(event?) {
    this.scrHeight = window.innerHeight;
    this.scrWidth = window.innerWidth;
  }

  texto: string = "";
  page: number = 1;
  size: number = 10;
  totalElements: number = 0;

  dataSource = new MatTableDataSource<PeriodicElement>(ELEMENT_DATA);

  selected = [];
  ColumnMode = ColumnMode;
  SelectionType = SelectionType;

  openNotificacion: boolean = false;
  codigoNotificacion: number = 0;

  empresas: any[]
  selectedEmpresa: any
  permitirAccionCompartirDocumentos : boolean = false;
  traduccion=firmados;

  constructor(
    private notificacionService: NotificacionService,
    private dialog: MatDialog,
    private toastService: ToastService,
    private loader: AppLoaderService,
    private activatedRoute: ActivatedRoute,
    public composeDialog: MatDialog,
    private localStorage: LocalStoreService,
    public translate: TranslateService,
    private menuService: MenuService,
    private TourGuideService:TourGuideService,
  ) {}

  ngOnInit() {
    if (window.innerWidth <= 599) this.size = 5;
    else this.size = 10;
    this.permitirAccionCompartirDocumentos = this.permitirCompartir();
    this.empresas = this.localStorage.getItem('sociedades');
    if (this.empresas && this.empresas.length > 0) {
      this.selectedEmpresa = this.empresas[0];
      this.evaluarURL();
      this.listar();
    } else {
      this.menuService.obtenerSociedades().subscribe(
        response => {
          if(response.estado) {
            this.localStorage.setItem('sociedades', response.sociedades)
            this.empresas = response.sociedades;
            this.selectedEmpresa = this.empresas[0];
            this.evaluarURL();
            this.listar();
          }
        }, err => {
          console.error('Error al obtener sociedades: ', err);
        }
      )
    }

  }

  evaluarURL() {
    let codNotificacion = this.activatedRoute.snapshot.queryParams["codNotificacion"];
    let codEmpresa = this.activatedRoute.snapshot.queryParams["codEmpresa"];

    if(codNotificacion && codEmpresa) {
      this.selectedEmpresa = this.empresas.filter(e => {return e.codigoEmpresa == codEmpresa})[0] || this.empresas[0];

      this.loader.open();
      this.notificacionService.obtenerNotificacionRedireccion(codNotificacion, codEmpresa, ESTADOS_NOTIFICACION.FINALIZADO).subscribe(r => {
        if(r.estado) {
          this.verDetalleProceso(r.notificacion)
        }
        
        this.loader.close();
      }, err => {
        console.error("Error: ", err);
        this.loader.close();
      })
    }
  }

  ngOnDestroy() {
  }

  buscar() {
    this.page = 1;
    this.listar();
  }

  listar() {
    this.notificacionParametro.codigoUsuario = 0;
    this.notificacionParametro.codigoEmpresa = this.selectedEmpresa.codigoEmpresa;
    this.notificacionParametro.estadoNotificacion =
      parametro.estadoNotificacion.firmado;

    this.notificacionService
      .listar(this.page - 1, this.texto, this.notificacionParametro, null, this.size)
      .subscribe((res) => {
        this.totalElements = res.totalElements;
        this.dataSource.data = res.content;

        if (this.openNotificacion) {
          if (res.content && res.content.length > 0) {
            for (let notificacion of res.content) {
              if (notificacion.codigoNotificacion == this.codigoNotificacion) {
                this.verDetalleProceso(notificacion);
                break;
              }
            }
          }

          this.openNotificacion = false;
        }
      });
  }

  downloadFile(blob: Blob, fileName: string) {
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = fileName;
    link.click();
  }

  verDocumento(data: any = {},marcarLectura) {
    this.loader.open()

    if (window.innerWidth < 849) {
      this.notificacionService.verDocumento(data).subscribe((res) => {
          this.downloadFile(res.body, data.archivoPrincipal);
          this.loader.close()
        });
    } else {
      this.loader.close()
      let dialogRef: MatDialogRef<any> = this.dialog.open(
        VerDocumentoPopupComponent,
        {
          width: "850px",
          height: "98%",
          disableClose: true,
          panelClass: "dialog-ver-documento",
          data: {
            payload: data,
            marcarLectura: marcarLectura
          },
        }
      )

      dialogRef.keydownEvents().subscribe(key => {
        if (key.keyCode === 27) dialogRef.close();
      })
    }
  }

  verDetalleProceso(data: any = {}, isNew?) {
    let title = isNew ? "Firma Digital" : "Actualizar Empresa";
    let dialogRef: MatDialogRef<any> = this.dialog.open(
      ProcesoDetallePopupComponent,
      {
        minWidth: "94%",
        disableClose: true,
        data: {
          title: title,
          payload: data,
          bandeja: true,
          nameBandeja: "FIRMADOS",
          codigoNotificacion: data.codigoNotificacion,
          selectedEmpresa: this.selectedEmpresa,
          codigoEmpresa: this.selectedEmpresa.codigoEmpresa,
          marcarRecepcion: true,
          marcarLectura: true,
        },
      }
    );

    dialogRef.keydownEvents().subscribe(key => {
      if (key.keyCode === 27) dialogRef.close();
    })
    dialogRef.afterClosed().subscribe(
      response => {
        if (response.actualizar) this.listar();
    });
  }

  updateFilter(event) {
    this.page = 1;
    this.texto = encodeURIComponent(event.target.value.toLowerCase());

    this.listar()
  }

  changePageTable(event) {
    this.page = event.page;
    this.listar()
  }

  descargar() {
    if (this.selected.length < 1) {
      this.toastService.showWarning("Debe seleccionar al menos una notificacion", "Advertencia");
      return;
    }

    let dialogRef: MatDialogRef<any> = this.dialog.open(
      DescargarDocumentosComponent,
      {
        width: "850px",
        height: "250px",
        disableClose: true,
        data: {
          descarga: false,
        },
      }
    );

    dialogRef.keydownEvents().subscribe(key => {
      if (key.keyCode === 27) dialogRef.close();
    })

    dialogRef.afterClosed().subscribe((res) => {
      if (res) {
        this.loader.open();
        this.notificacionService.descargarTodos(this.selected).subscribe(p => {
          DownloadUtil.downloadDateFile(p.body, "Documentos", DownloadUtil.ZIP_EXTENSION)
          this.loader.close();
        });
      }

    });
  }

  onSelect({ selected }) {
    this.selected.splice(0, this.selected.length);
    this.selected.push(...selected);
  }

  descargarExcel() {
    this.loader.open();
    this.notificacionService.descargarExcel(this.notificacionParametro, this.texto, true)
      .subscribe(p => {
        DownloadUtil.downloadDateFile(p.body, "", DownloadUtil.EXCEL_EXTENSION);
        this.loader.close();
      });
  }

  descargarCSV() {
    this.loader.open();
    this.notificacionService.descargarCSV(this.notificacionParametro, this.texto, true)
      .subscribe(p => {
        DownloadUtil.downloadDateFile(p.body, "", DownloadUtil.CSV_EXTENSION);
        this.loader.close();
      });
  }

  enviarDocumento(row){
      let dialogRef: MatDialogRef<any> = this.dialog.open(EnviarDocumentoComponent,
        {
          width: "630px",
          disableClose: true,
          data: {
            codigoPrincipal: row.codArchivoPrincipal,
          },
        }
      );
  
      dialogRef.afterClosed().subscribe(res => {
        if (res) {
          console.log('res envio: ',res);
          
        }
      })
  }
  
  verCompartir(data: any = {}) {
    let dialogRef: MatDialogRef<any> = this.dialog.open(
      CompartirComponent,
      {
        width: "40%",
        panelClass: "dialog-ver-documento",
        data: {
          codigoNotificacion: data.codigoNotificacion,
          isPF:false
        },
      }
    );

    dialogRef.keydownEvents().subscribe(key => {
      if (key.keyCode === 27) dialogRef.close();
    })
  }

  permitirCompartir(): boolean{
    let perfilesPermitidos= ["ROLE_APPROVER","ROLE_SIGNNER","ROLE_MANAGER","ROLE_REPORT"];
    let listaPerfiles = this.localStorage.getItem('perfiles');

    for (const perfil of listaPerfiles) {
      for(const p of perfilesPermitidos){
        if(perfil.nombrePerfil==p){
          return true;
        };
      }      
    }
    return false;
  }
  
  abrirComentarios(data: any = {}) {
    let dialogRef: MatDialogRef<any> = this.dialog.open(
      ComentariosComponent,
      {
        width: "650px",
        height: "50%",
        data: {
          title: "Comentarios",
          codNotificacion : data.codigoNotificacion,
          marcarLectura:true
        },
      }
    );
    dialogRef.afterClosed().subscribe(
      response => {
        if (response.actualizar) this.listar();
      });
  }

  startTour() {
    this.guia();
    this.TourGuideService.startTour();
  }

  guia() {
    const idioma = this.localStorage.getItem('idioma');
    this.TourGuideService.buttonTranslate(idioma);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].empresa}`, `${this.traduccion[idioma].desEmpresa}`, '#empresa', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].busqueda}`, `${this.traduccion[idioma].desBusqueda}`, '#busqueda', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].desde}`, `${this.traduccion[idioma].desDesde}`, '#desde', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].hasta}`, `${this.traduccion[idioma].desHasta}`, '#hasta', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].buscar}`, `${this.traduccion[idioma].desBuscar}`, '#buscar', 'left', 2);

    if (this.dataSource.data.length > 0) {
      this.TourGuideService.añadirPasos(`${this.traduccion[idioma].verPDF}`, `${this.traduccion[idioma].desVerPDF}`, '#pdf', 'left', 2);

      this.TourGuideService.añadirPasos(`${this.traduccion[idioma].detalles}`, `${this.traduccion[idioma].desDetalles}`, '#detalles', 'left', 2);

      this.TourGuideService.añadirPasos(`${this.traduccion[idioma].compartir}`, `${this.traduccion[idioma].desCompartir}`, '#compartir', 'left', 2);

      this.TourGuideService.añadirPasos(`${this.traduccion[idioma].comentarios}`, `${this.traduccion[idioma].desComentarios}`, '#comentarios', 'left', 2);
    }
    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].excel}`, `${this.traduccion[idioma].desExcel}`, '#excel', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].csv}`, `${this.traduccion[idioma].desCSV}`, '#csv', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].documentos}`, `${this.traduccion[idioma].desDocumentos}`, '#documentos', 'bottom', 3);
  }
}
