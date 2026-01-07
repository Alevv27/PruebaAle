import { Component, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, Validators, FormGroup } from "@angular/forms";
import { MatTableDataSource } from "@angular/material/table";
import { SelectionModel } from "@angular/cdk/collections";
import { MatPaginator } from "@angular/material/paginator";
import { MatSort } from "@angular/material/sort";
import { NotificacionService } from "app/services/softnet/notificacion.service";
import { parametro } from "app/shared/util/parametros";
import * as moment from "moment";
import { LocalStoreService } from "app/shared/services/local-store.service";
import { saveAs } from "file-saver";
import { TourGuideService } from "app/shared/services/tour-guide.service";

import {
  DateAdapter,
  MAT_DATE_FORMATS,
  MAT_DATE_LOCALE,
} from "@angular/material/core";
import {
  MAT_MOMENT_DATE_FORMATS,
  MomentDateAdapter,
} from "@angular/material-moment-adapter";

import { JwtAuthService } from "../../../shared/services/auth/jwt-auth.service";
import { MatDialog, MatDialogRef } from "@angular/material/dialog";
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";

import { CertificadoService } from "app/services/softnet/certificado.service";
import { ToastService } from "app/shared/services/toast-service";
import { ColumnMode, SelectionType } from "@swimlane/ngx-datatable";
import { HostListener } from "@angular/core";
import { ActivatedRoute, Params } from "@angular/router";
import { DownloadUtil } from "app/shared/util/download-util";
import { PortalFirmaService } from "app/services/softnet/portal-firma.service";
import { VerDocumentoPopupComponent } from "app/views/procesos/component/ver-documento-popup/ver-documento-popup.component";
import { EnviarDocumentoComponent } from "./enviar-documento/enviar-documento.component";
import { Subscription } from "rxjs";
import { MenuService } from "app/services/softnet/menu.service";
import {language} from "app/shared/language/language.properties"
import { TranslateService } from '@ngx-translate/core';
import { CompartirComponent } from "app/views/procesos/firmados/compartir/compartir.component";
import { documentosFirmados } from "app/shared/language/traducciones.properties";

export interface PeriodicElement {
  name: string;
  position: number;
  weight: number;
  symbol: string;
  codigoNotificacion: number;
}
const ELEMENT_DATA: PeriodicElement[] = [];
export const MY_FORMATS = {
  parse: {
    dateInput: "LL",
  },
  display: {
    dateInput: "DD/MM/YYYY",
    monthYearLabel: "YYYY",
    dateA11yLabel: "LL",
    monthYearA11yLabel: "YYYY",
  },
};

@Component({
  selector: "app-documentos-firmados",
  templateUrl: "./documentos-firmados.component.html",
  styleUrls: ["./documentos-firmados.component.css"],
  providers: [
    { provide: MAT_DATE_LOCALE, useValue: "es" },
    {
      provide: DateAdapter,
      useClass: MomentDateAdapter,
      deps: [MAT_DATE_LOCALE],
    },
    { provide: MAT_DATE_FORMATS, useValue: MY_FORMATS },
  ],
})
export class DocumentosFirmadosComponent implements OnInit {
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort: MatSort;
  scrHeight: any;
  scrWidth: any;
  scrollBarHorizontal = window.innerWidth < 1200;
  @HostListener("window:resize", ["$event"])
  getScreenSize(event?) {
    this.scrHeight = window.innerHeight;
    this.scrWidth = window.innerWidth;
    window.onresize = () => {
      this.scrollBarHorizontal = window.innerWidth < 1200;
    };
  }
  displayedColumns: string[] = [
    "select",
    "codigo",
    "nombreDocumento",
    "empresa",
    "fechaFirma",
    "accion",
  ];
  dataSource = new MatTableDataSource<PeriodicElement>(ELEMENT_DATA);

  notificacionParametro: any = {};
  param: any = {};
  parametro: any = [];
  tipoCertificado = null;
  empresa: any = {};
  texto: string = "";
  page: number = 1;
  totalElements: number = 0;
  selected = [];
  ColumnMode = ColumnMode;
  SelectionType = SelectionType;
  isApprover: boolean;

  loading: boolean = false;

  openNotificacion: boolean = false;
  codigoNotificacion: number = 0;

  empresas: any[];
  selectedEmpresa: any;
  languages = language
  traduccion = documentosFirmados;
  constructor(
    private certificadoService: CertificadoService,
    private dialog: MatDialog,
    private loader: AppLoaderService,
    public localStorage: LocalStoreService,
    public notificacionService: NotificacionService,
    private toastService: ToastService,
    private activatedRoute: ActivatedRoute,
    private portalFirmaService: PortalFirmaService,
    private menuService: MenuService,
    public translate: TranslateService,
    private TourGuideService:TourGuideService
  ) {
    let idioma: string = localStorage.getItem('idioma');
    this.translate.use(idioma);
    this.getScreenSize();
  }

  ngOnInit(): void {
    this.notificacionParametro.fechaInicio = new Date(
      new Date().getTime() - 14 * 24 * 60 * 60 * 1000
    );
    this.notificacionParametro.fechaFin = new Date();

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
    let codNotificacion = this.activatedRoute.snapshot.queryParams[
      "codNotificacion"
    ];

    if (codNotificacion) {
      this.openNotificacion = true;
      this.codigoNotificacion = codNotificacion;
    }
  }

  listadoEmpresas() {
    this.notificacionService.listarEmpresas().subscribe((res) => {
    });
  }

  buscandoSubscription: Subscription;

  listar() {
    this.notificacionParametro.codigoUsuario = 0;
    this.notificacionParametro.codigoEmpresa = this.selectedEmpresa.codigoEmpresa;
    this.notificacionParametro.estadoNotificacion =
      parametro.estadoNotificacion.pendiente;

    this.loading = true;

    if (this.buscandoSubscription) this.buscandoSubscription.unsubscribe();

    this.buscandoSubscription = this.portalFirmaService
      .listarPF(this.page - 1, this.texto, this.notificacionParametro, false)
      .subscribe(
        (res) => {
          this.loading = false;

          this.totalElements = res.totalElements;
          this.dataSource.data = res.content;
        },
        (err) => {
          this.loading = false;
          console.log("Error al listar notificaiones pendientes: ", err);
        }
      );
  }

  buscar() {
    this.page = 1;
    this.listar();
  }

  updateFilter(event) {
    this.texto = encodeURIComponent(event.target.value.toLowerCase());
    this.page = 1;
    this.listar();
  }

  changePageTable(event) {
    this.page = event.page;
    this.listar();
  }

  verDocumento(data: any = {}, isNew?) {
    this.loader.open();
    data.codigoEmpresa = this.selectedEmpresa.codigoEmpresa
    if (window.innerWidth < 849) {
      this.notificacionService.verDocumento(data).subscribe((res) => {
        this.downloadFile(res.body, data.archivoPrincipal);
        this.loader.close();
      });
    } else {
      this.loader.close();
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
          },
        }
      );

      dialogRef.keydownEvents().subscribe((key) => {
        if (key.keyCode === 27) dialogRef.close();
      });
    }
  }

  downloadFile(blob: Blob, fileName: string) {
    const link = document.createElement("a");
    link.href = window.URL.createObjectURL(blob);
    link.download = fileName;
    link.click();
  }

  listarCertificado() {
    this.certificadoService
      .listar()
      .subscribe((res) => {
        this.tipoCertificado = res.origenEstado;
      });
  }

  onSelect({ selected }) {
    this.selected.splice(0, this.selected.length);
    this.selected.push(...selected);
  }

  descargarExcel() {
    this.loader.open();
    this.portalFirmaService.excel(this.notificacionParametro)
      .subscribe(p => {
        DownloadUtil.downloadDateFile(p.body, "", DownloadUtil.EXCEL_EXTENSION);
        this.loader.close();
      });
  }

  descargarCSV() {
    this.loader.open();
    this.portalFirmaService.csv(this.notificacionParametro)
      .subscribe((p) => {
        DownloadUtil.downloadDateFile(p.body, "", DownloadUtil.CSV_EXTENSION);
        this.loader.close();
      });
  }

  descargar() {
    if (this.selected.length > 0) {
      this.loader.open();

      this.portalFirmaService.descargarDocumentos(this.selected).subscribe(
        response => {
          this.loader.close();
          DownloadUtil.downloadDateFile(response.body, "", DownloadUtil.ZIP_EXTENSION);
        },
        err => {
          this.loader.close();
          this.toastService.showError('Error de conexión', 'Error');
          console.error('Error: ', err);
        }
      )
    } else {
      this.toastService.showWarning('Debe seleccionar al menos un documento', 'Advertencia');
    }
  }

  enviarDocumento(row) {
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
      }
    })
  }

  verCompartir(data: any = {}) {
    console.log(data);
    
    let dialogRef: MatDialogRef<any> = this.dialog.open(
      CompartirComponent,
      {
        width: "40%",
        panelClass: "dialog-ver-documento",
        data: {
          //documentos firmados
          codArchivoPrincipal:data.codArchivoPrincipal,
          archivoPrincipal:data.archivoPrincipal,
          //procesos firmados
          codigoNotificacion: data.codigoNotificacion,
          //flag determinante
          isPF:true
        },
      }
    );

    dialogRef.keydownEvents().subscribe(key => {
      if (key.keyCode === 27) dialogRef.close();
    })
  }

  startTour() {
    this.guia();
    this.TourGuideService.startTour();
  }

  guia() {
    const idioma = this.localStorage.getItem('idioma');
    this.TourGuideService.buttonTranslate(idioma);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].empresa}`, `${this.traduccion[idioma].desEmpresa}`, '#empresa', 'bottom', 1);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].busqueda}`, `${this.traduccion[idioma].desBusqueda}`, '#busqueda', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].desde}`, `${this.traduccion[idioma].desDesde}`, '#desde', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].hasta}`, `${this.traduccion[idioma].desHasta}`, '#hasta', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].buscar}`, `${this.traduccion[idioma].desBuscar}`, '#buscar', 'left', 2);

    if (this.dataSource.data.length > 0) {
      this.TourGuideService.añadirPasos(`${this.traduccion[idioma].pdf}`, `${this.traduccion[idioma].desPDF}`, '#pdf', 'left', 2);

      this.TourGuideService.añadirPasos(`${this.traduccion[idioma].email}`, `${this.traduccion[idioma].desEmail}`, '#email', 'left', 2);
    }
    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].excel}`, `${this.traduccion[idioma].desExcel}`, '#excel', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].csv}`, `${this.traduccion[idioma].desCSV}`, '#csv', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].documentos}`, `${this.traduccion[idioma].desDocumentos}`, '#documentos', 'bottom', 3);
  }

}
