import { Component, HostListener, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { NotificacionService } from '../../../services/softnet/notificacion.service';
import { parametro } from "../../../shared/util/parametros";
import { JwtAuthService } from 'app/shared/services/auth/jwt-auth.service';
import { DescargarDocumentosComponent } from '../component/descargar-documentos/descargar-documentos.component';
import { AppLoaderService } from 'app/shared/services/app-loader/app-loader.service';
import { ToastService } from 'app/shared/services/toast-service';
import { ColumnMode, SelectionType } from '@swimlane/ngx-datatable';
import { VerDocumentoPopupComponent } from '../component/ver-documento-popup/ver-documento-popup.component';
import { DownloadUtil } from 'app/shared/util/download-util';
import { ProcesoDetallePopupComponent } from '../component/proceso-detalle-popup/proceso-detalle-popup.component';
import { LocalStoreService } from 'app/shared/services/local-store.service';
import { MenuService } from 'app/services/softnet/menu.service';
import { TranslateService } from '@ngx-translate/core';
import {language} from "app/shared/language/language.properties"
import { ActivatedRoute } from '@angular/router';
import { ESTADOS_NOTIFICACION } from 'assets/constantes/parametros.constantes';
import { ComentariosComponent } from '../pendiente/comentarios/comentarios.component';
import { TourGuideService } from 'app/shared/services/tour-guide.service';
import { curso } from 'app/shared/language/traducciones.properties';

@Component({
  selector: 'app-curso',
  templateUrl: './curso.component.html',
  styleUrls: ['./curso.component.css'],
})
export class CursoComponent implements OnInit {
  languages = language

  notificacionParametro = {
    codigoUsuario: 0,
    fechaInicio: new Date(new Date().getTime() - 14 * 24 * 60 * 60 * 1000),
    fechaFin: new Date(),
    codigoEmpresa: 0,
    estadoNotificacion: 0
  }

  @HostListener("window:resize", ["$event"])
  getScreenSize(event?) {
    if (window.innerWidth <= 599) this.size = 5;
    else this.size = 10;
  }

  texto: string = "";

  // Variables para la paginación
  page: number = 1;
  size: number = 10;
  totalElements: number = 0;

  items: any[];
  getItemSub: Subscription;
  isMobile;
  screenSizeWatcher: Subscription;
  selectToggleFlag = false;
  notificacion: any[];
  temp = [];
  messages;

  selected = [];
  // Variables de configuracion de la tabla
  ColumnMode = ColumnMode;
  SelectionType = SelectionType;

  empresas: any[]
  selectedEmpresa: any
  isApprover: boolean
  traduccion=curso;

  constructor(
    private notificacionService: NotificacionService,
    private dialog: MatDialog,
    private loader: AppLoaderService,
    private activatedRoute: ActivatedRoute,
    private toastService: ToastService,
    private localStorage: LocalStoreService,
    private menuService: MenuService,
    private TourGuideService: TourGuideService,
    public translate: TranslateService,
  ) {}

  ngOnInit() {
    if (window.innerWidth <= 599) this.size = 5;
    else this.size = 10;

    this.texto = ""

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

  ngOnDestroy() {
    if (this.getItemSub) {
      this.getItemSub.unsubscribe()
    }
  }

  evaluarURL() {
    let codNotificacion = this.activatedRoute.snapshot.queryParams["codNotificacion"];
    let codEmpresa = this.activatedRoute.snapshot.queryParams["codEmpresa"];

    if(codNotificacion && codEmpresa) {
      this.selectedEmpresa = this.empresas.filter(e => {return e.codigoEmpresa == codEmpresa})[0] || this.empresas[0];

      this.loader.open();
      this.notificacionService.obtenerNotificacionRedireccion(codNotificacion, codEmpresa, ESTADOS_NOTIFICACION.EN_PROCESO).subscribe(r => {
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

  buscar() {
    this.page = 1;
    this.listar();
  }

  listar() {
    this.notificacionParametro.codigoUsuario = 0
    this.notificacionParametro.codigoEmpresa = this.selectedEmpresa.codigoEmpresa
    this.notificacionParametro.estadoNotificacion = parametro.estadoNotificacion.proceso

    this.notificacionService
      .listar(this.page - 1, this.texto, this.notificacionParametro, true, this.size)
      .subscribe(response => {
        this.totalElements = response.totalElements;
        this.notificacion = response.content;
        this.temp = response.content;
      });
  }

  updateFilter(event) {
    this.texto = encodeURIComponent(event.target.value.toLowerCase());
    this.page = 1;
    this.listar()
  }

  changePageTable(event) {
    this.page = event.page;
    this.listar();
  }

  onSelect({ selected }) {
    this.selected.splice(0, this.selected.length);
    this.selected.push(...selected);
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
          firmarEnabled: false,
          codigoNotificacion: data.codigoNotificacion, isApprover: this.isApprover,
          selectedEmpresa: this.selectedEmpresa,
          codigoEmpresa: this.selectedEmpresa.codigoEmpresa,
          marcarRecepcion: true,
          marcarLectura: true,
        },
      }
    );

    dialogRef.keydownEvents().subscribe((key) => {
      if (key.keyCode === 27) dialogRef.close();
    });

    dialogRef.afterClosed().subscribe(
      response => {
        if (response.actualizar) this.listar();
        this.listar();
    });
  }

  verDocumento(data: any = {}, marcarLectura) {
    this.loader.close()
    let dialogRef: MatDialogRef<any> = this.dialog.open(
      VerDocumentoPopupComponent,
      {
        width: "850px",
        height: "98%",
        disableClose: true,
        panelClass: "dialog-ver-documento",
        data: {
          title: "title",
          payload: data,
          marcarLectura: marcarLectura
        },
      }
    );

    dialogRef.keydownEvents().subscribe(key => {
      if (key.keyCode === 27) dialogRef.close();
    })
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

  descargar() {
    if (this.selected.length < 1) {
      this.toastService.showWarning("Debe seleccionar al menos una notificacion", "Advertencia");
      return;
    }

    let dialogRef: MatDialogRef<any> = this.dialog.open(DescargarDocumentosComponent,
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

    dialogRef.afterClosed().subscribe(res => {
      if (res) {
        this.loader.open();
        this.notificacionService.descargarTodos(this.selected)
          .subscribe(p => {
            DownloadUtil.downloadDateFile(
              p.body,
              "Documentos",
              DownloadUtil.ZIP_EXTENSION
            )
            this.loader.close();
          });
      }

    });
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

    if (this.notificacion.length > 0) {
      this.TourGuideService.añadirPasos(`${this.traduccion[idioma].verPDF}`, `${this.traduccion[idioma].desVerPDF}`, '#pdf', 'left', 2);

      this.TourGuideService.añadirPasos(`${this.traduccion[idioma].detalles}`, `${this.traduccion[idioma].desDetalles}`, '#detalles', 'left', 2);

      this.TourGuideService.añadirPasos(`${this.traduccion[idioma].comentarios}`, `${this.traduccion[idioma].desComentarios}`, '#comentarios', 'left', 2);
    }
    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].excel}`, `${this.traduccion[idioma].desExcel}`, '#excel', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].csv}`, `${this.traduccion[idioma].desCSV}`, '#csv', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].documentos}`, `${this.traduccion[idioma].desDocumentos}`, '#documentos', 'bottom', 3);
  }

}
