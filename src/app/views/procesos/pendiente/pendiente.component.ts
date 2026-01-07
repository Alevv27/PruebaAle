import { Component, OnInit, ViewChild } from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { NotificacionService } from "app/services/softnet/notificacion.service";
import { parametro } from "app/shared/util/parametros";
import { LocalStoreService } from "app/shared/services/local-store.service";
import { MatDialog, MatDialogRef } from "@angular/material/dialog";
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";
import { FirmarHsmPopupComponent } from "./firmar-hsm-popup/firmar-hsm-popup.component";
import { ProcesoDetallePopupComponent } from "../component/proceso-detalle-popup/proceso-detalle-popup.component";
import { VerDocumentoPopupComponent } from "../component/ver-documento-popup/ver-documento-popup.component";
import { RechazarProcesoPopupComponent } from "../component/rechazar-proceso-popup/rechazar-proceso-popup.component";
import { DescargarDocumentosComponent } from "../component/descargar-documentos/descargar-documentos.component";
import { ToastService } from "app/shared/services/toast-service";
import { ColumnMode, SelectionType } from "@swimlane/ngx-datatable";
import { HostListener } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { DownloadUtil } from "app/shared/util/download-util";
import { MenuService } from "app/services/softnet/menu.service";
import { ConfiguracionFirmaComponent } from "./configuracion-firma/configuracion-firma.component";
import { language } from "app/shared/language/language.properties"
import { ESTADOS_NOTIFICACION } from "assets/constantes/parametros.constantes";
import { ComentariosComponent } from "./comentarios/comentarios.component";
import { FirmaConLoginComponent } from "../component/firma-con-login/firma-con-login.component";
import { TourGuideService } from "app/shared/services/tour-guide.service";
import { TranslateService } from "@ngx-translate/core";
import { pendiente } from "app/shared/language/traducciones.properties";

@Component({
  selector: "app-pendiente",
  templateUrl: "./pendiente.component.html",
  styleUrls: ["./pendiente.component.css"],
})
export class PendienteComponent implements OnInit {
  // Variables del tamaño de la pantalla
  scrHeight: any;
  scrWidth: any;
  @HostListener("window:resize", ["$event"])
  getScreenSize(event?) {
    this.scrHeight = window.innerHeight;
    this.scrWidth = window.innerWidth;
  }

  // Variables para la busqueda
  texto: string = "";
  notificacionParametro: any = {};
  param: any = {};
  parametro: any = [];
  empresa: any = {}
  languages = language
  // Varibles para la paginacion
  page: number = 1;
  size: number = 10;
  totalElements: number = 0;

  isApprover: boolean;

  selected = [];
  dataSource = new MatTableDataSource<any>();
  // Variables de configuracion de la tabla
  ColumnMode = ColumnMode;
  SelectionType = SelectionType;

  loading: boolean = false;

  // Variables de redireccionamiento
  openNotificacion: boolean = false;
  codigoNotificacion: number = 0;

  // Variables de sociedades
  empresas: any[]
  selectedEmpresa: any
  traduccion=pendiente;
  private selectedIds = new Set<number>();
  private selectedRowsMap = new Map<number, any>();
  private getId = (r: any) => r?.codigoNotificacion;
  public isFirmaDigitalActive: boolean = false;
  constructor(
    private dialog: MatDialog,
    private loader: AppLoaderService,
    private localStorage: LocalStoreService,
    private notificacionService: NotificacionService,
    private toastService: ToastService,
    private activatedRoute: ActivatedRoute,
    private menuService: MenuService,
    private TourGuideService:TourGuideService,
    public translate: TranslateService,
  ) {}

  ngOnInit(): void {
    if (window.innerWidth <= 599) this.size = 5;
    else this.size = 10;

    this.notificacionParametro.fechaInicio = new Date(
      new Date().getTime() - 14 * 24 * 60 * 60 * 1000
    );
    this.notificacionParametro.fechaFin = new Date();

    this.isApprover = false;
    this.cargarParametroFirmaDigital();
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

  private evaluarURL() {
    let codNotificacion = this.activatedRoute.snapshot.queryParams["codNotificacion"];
    let codEmpresa = this.activatedRoute.snapshot.queryParams["codEmpresa"];

    if(codNotificacion && codEmpresa) {
      this.selectedEmpresa = this.empresas.filter(e => {return e.codigoEmpresa == codEmpresa})[0] || this.empresas[0];

      this.loader.open();
      this.notificacionService.obtenerNotificacionRedireccion(codNotificacion, codEmpresa, ESTADOS_NOTIFICACION.PENDIENTE).subscribe(r => {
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

  private listar() {
    this.notificacionParametro.codigoUsuario = 0;
    this.notificacionParametro.codigoEmpresa = this.selectedEmpresa.codigoEmpresa;
    this.notificacionParametro.estadoNotificacion =
      parametro.estadoNotificacion.pendiente;

    this.loading = true;

    this.notificacionService
      .listar(this.page - 1, this.texto, this.notificacionParametro, false, this.size)
      .subscribe(
        (pagina) => {
          this.loading = false;
          this.totalElements = pagina.totalElements;
          this.dataSource.data = pagina.content;

          this.selected = (this.dataSource.data || []).filter(r =>
            this.selectedIds.has(this.getId(r))
          );

          if (this.openNotificacion) {
            if (pagina.content && pagina.content.length > 0) {
              for (let n of pagina.content) {
                if (n.codigoNotificacion == this.codigoNotificacion) {
                  this.verDetalleProceso(n);
                  break;
                }
              }
            }
            this.openNotificacion = false;
          }
        },
        (err) => {
          this.loading = false;
          this.toastService.showError("Error de conexión", "Error");
          console.log("Error:", err);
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

  firmar(data) {
    const seleccionTotal = Array.from(this.selectedRowsMap.values());
    if (seleccionTotal.length < 1) {
      this.toastService.showWarning("Debe seleccionar al menos una notificacion", "Advertencia");
      return;
    }

    const dialogRef: MatDialogRef<any> = this.dialog.open(FirmarHsmPopupComponent, {
      width: "469px",
      disableClose: true,
      data: {
        title: "Firma Digital",
        payload: data,
        isApprover: this.isApprover,
        ruc: this.selectedEmpresa,
        empresa: this.selectedEmpresa,
        codigoEmpresa: this.selectedEmpresa.codigoEmpresa,
        notificaciones: seleccionTotal
      },
    });

    dialogRef.keydownEvents().subscribe((key) => {
      if (key.keyCode === 27) dialogRef.close();
    });

    dialogRef.afterClosed().subscribe(response => {
      if (response) {
        this.selectedIds.clear();
        this.selectedRowsMap.clear();
        this.selected = [];
        this.listar();
      }
    });
}

  aprobar(data) {
    if (this.selected.length < 1) {
      this.toastService.showWarning(
        "Debe seleccionar al menos una notificacion",
        "Advertencia"
      );
      return;
    }

    this.param.codigoUsuario = 0;
    this.param.codigoEmpresa = this.selectedEmpresa.codigoEmpresa;
    this.param.listaNotificacion = this.selected;

    let title = !this.isApprover ? "Firma Digital" : "Aprobar Documentos";
    let dialogRef: MatDialogRef<any> = this.dialog.open(
      FirmarHsmPopupComponent,
      {
        width: "469px",
        disableClose: true,
        data: {
          title: title,
          payload: data,
          isApprover: this.isApprover,
          empresa: this.empresa
        },
      }
    );

    dialogRef.keydownEvents().subscribe((key) => {
      if (key.keyCode === 27) dialogRef.close();
    });

    dialogRef.afterClosed().subscribe((res) => {
      if (res) {
        this.loader.open();
        this.param.isApprover = this.isApprover
        this.notificacionService.firmaToken(this.param).subscribe((p) => {
          this.loader.close();
          if (p.estado != null) {
            if (p.estado) {
              this.listar();
              this.toastService.showSuccess(p.mensaje, "Éxito");
            } else this.toastService.showError(p.mensaje, "Error");
          } else this.toastService.showError("Error de conexión", "Error");
        });
      }
    });
  }

  verDocumento(data: any = {},marcarLectura) {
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
            marcarLectura: marcarLectura,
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

  rechazarNotificacion(data: any = {}, isNew?) {
    let title = isNew ? "Rechazar Notificacion" : "Actualizar Empresa";
    let dialogRef: MatDialogRef<any> = this.dialog.open(
      RechazarProcesoPopupComponent,
      {
        maxWidth: "98%",
        maxHeight: "98%",
        //width: "850px",
        disableClose: true,
        data: {
          title: title,
          payload: data,
          codigoNotificacion: data.codigoNotificacion,
        },
      }
    );

    dialogRef.keydownEvents().subscribe((key) => {
      if (key.keyCode === 27) dialogRef.close();
    });

    dialogRef.afterClosed().subscribe((res) => {
      if (res) {
        this.loader.open();
        this.notificacionService
          .rechazar(data.codigoNotificacion, res.texto)
          .subscribe((res) => {
            this.loader.close();

            if (res != null) {
              if (res.estado) {
                this.toastService.showSuccess(res.mensaje, "Éxito");
                this.listar();
              } else this.toastService.showWarning(res.mensaje, "Advertencia");
            } else this.toastService.showError("Error de conexión", "Error");
          });
      }
    });
  }

  verDetalleProceso(data: any = {}, isNew?) {
    let title = isNew ? "Firma Digital" : "Actualizar Empresa";
    let dialogRef: MatDialogRef<any> = this.dialog.open(
      ProcesoDetallePopupComponent,
      {
        //height: "92%",
        minWidth: "94%",
        //width: "850px",
        disableClose: true,
        data: {
          title: title,
          payload: data, 
          bandeja: true,
          codUsuario: 0,
          nameBandeja: "PENDIENTE",
          pendiente: true,
          codigoNotificacion: data.codigoNotificacion,
          isApprover: this.isApprover,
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

  descargar() {
    if (this.selected.length < 1) {
      this.toastService.showWarning(
        "Debe seleccionar al menos una notificacion",
        "Advertencia"
      );
      return;
    }

    let dialogRef: MatDialogRef<any> = this.dialog.open(
      DescargarDocumentosComponent,
      {
        disableClose: true,
        data: {
          descarga: false,
        },
      }
    );

    dialogRef.keydownEvents().subscribe((key) => {
      if (key.keyCode === 27) dialogRef.close();
    });

    dialogRef.afterClosed().subscribe((res) => {
      if (res) {
        this.loader.open();
        this.notificacionService
          .descargarTodos(this.selected, true)
          .subscribe((p) => {
            DownloadUtil.downloadDateFile(p.body, "Documentos", DownloadUtil.ZIP_EXTENSION);
            this.loader.close();
          });
      }
    });
  }

  cargarParametroFirmaDigital() {
    this.notificacionService.obtenerParametroFirmaDigital().subscribe(
      (response) => {
        if (response.estado && response.valor === '1') {
          this.isFirmaDigitalActive = true;
        } else {
          this.isFirmaDigitalActive = false;
        }
      },
      (error) => {
        this.toastService.showError('Error al obtener el parámetro', 'Error');
      }
    );
  }

  firmarMasivamente() {
  if (this.selected.length < 1) {
    this.toastService.showWarning("Debe seleccionar al menos una notificación", "Advertencia");
    return;
  }

  const data = {
    title: 'Firma masiva asíncrona',
    isApprover: false,
    firmaMasivaAsincrona: true,
    empresa: { codigoEmpresa: this.selectedEmpresa.codigoEmpresa },
    notificaciones: this.selected
      .map(n => n.codigoNotificacion)
      .filter(cod => cod !== undefined && cod !== null)
  };
 
  if (data.notificaciones.length === 0) {
    this.toastService.showWarning("Los elementos seleccionados no tienen un código de notificación válido", "Advertencia");
    return;
  }

  let dialogRef = this.dialog.open(FirmarHsmPopupComponent, {
    width: '469px',
    disableClose: true,
    data: data
  }); 
  
  dialogRef.afterClosed().subscribe(result => {
    if (result) {
      this.buscar();
    }
  });
}

  onSelect({ selected }) {
    const pageRows = (this.dataSource.data || []);
    const pageIds = pageRows.map(this.getId).filter(id => id != null);

    pageIds.forEach(id => {
      this.selectedIds.delete(id);
      this.selectedRowsMap.delete(id);
    });

    selected.forEach(r => {
      const id = this.getId(r);
      if (id != null) {
        this.selectedIds.add(id);
        this.selectedRowsMap.set(id, r);
      }
    });

    this.selected = pageRows.filter(r => this.selectedIds.has(this.getId(r)));
  }

  isAllCurrentPageSelected(): boolean {
    return this.totalElements > 0 && this.selectedIds.size === this.totalElements;
  }
  isSomeCurrentPageSelected(): boolean {
    return this.selectedIds.size > 0 && this.selectedIds.size < this.totalElements;
  }
  toggleMaster(checked: boolean): void {
    if (checked) {
      this.loader.open("Seleccionando todos...");
      this.notificacionService
        .listar(0, this.texto, this.notificacionParametro, false, this.totalElements)
        .subscribe(pagina => {
          this.loader.close();
          this.selectedIds.clear();
          this.selectedRowsMap.clear();

          (pagina.content || []).forEach(r => {
            const id = this.getId(r);
            if (id != null) {
              this.selectedIds.add(id);
              this.selectedRowsMap.set(id, r);
            }
          });

          this.selected = (this.dataSource.data || []).filter(r => this.selectedIds.has(this.getId(r)));
        });
    } else {
      this.selectedIds.clear();
      this.selectedRowsMap.clear();
      this.selected = [];
    }
  }

  verConfiguracionFima() {
    this.dialog.open(ConfiguracionFirmaComponent, {
      disableClose: true
    })

  }

  descargarExcel() {
    this.loader.open();
    this.notificacionService
      .descargarExcel(this.notificacionParametro, this.texto, false)
      .subscribe((p) => {
        DownloadUtil.downloadDateFile(p.body, "", DownloadUtil.EXCEL_EXTENSION);
        this.loader.close();
      });
  }

  descargarCSV() {
    this.loader.open();
    this.notificacionService
      .descargarCSV(this.notificacionParametro, this.texto, false)
      .subscribe((p) => {
        DownloadUtil.downloadDateFile(p.body, "", DownloadUtil.CSV_EXTENSION);
        this.loader.close();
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

//Integracion visor vippinn
verDocumentoFCL(data: any = {}){
  console.log(data);

  this.loader.open();
  data.codigoEmpresa = this.selectedEmpresa.codigoEmpresa
  if (this.scrWidth < 849) {
    this.notificacionService.verDocumento(data).subscribe((res) => {
      console.log(res);
      
      this.downloadFile(res.body, "data");
      this.loader.close();
    });
  } else {
    this.loader.close();
    let dialogRef: MatDialogRef<any> = this.dialog.open(
      FirmaConLoginComponent,
      {
        width: "100%",
        height: "100%",
        autoFocus: false, 
        disableClose: true,
        panelClass: "dialog-ver-documento",
        data: {
          title: "title",
          payload: data,
          marcarLectura: true,
        },
      }
    );

    dialogRef.keydownEvents().subscribe((key) => {
      if (key.keyCode === 27) dialogRef.close();
    });
  }
  
}
  
  startTour() {
    this.guia();
    this.TourGuideService.startTour();
  }
  
  guia() {
    const idioma = this.localStorage.getItem('idioma');
    this.TourGuideService.buttonTranslate(idioma);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].configurar}`, `${this.traduccion[idioma].desConfigurar}`, '#configurar', 'left', 1);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].empresa}`, `${this.traduccion[idioma].desEmpresa}`, '#empresa', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].busqueda}`, `${this.traduccion[idioma].desBusqueda}`, '#busqueda', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].desde}`, `${this.traduccion[idioma].desDesde}`, '#desde', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].hasta}`, `${this.traduccion[idioma].desHasta}`, '#hasta', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].buscar}`, `${this.traduccion[idioma].desBuscar}`, '#buscar', 'left', 2);

    if (this.dataSource.data.length > 0) {
      this.TourGuideService.añadirPasos(`${this.traduccion[idioma].verPDF}`, `${this.traduccion[idioma].desVerPDF}`, '#pdf', 'left', 2);

      this.TourGuideService.añadirPasos(`${this.traduccion[idioma].detalles}`, `${this.traduccion[idioma].desDetalles}`, '#detalles', 'left', 2);

      this.TourGuideService.añadirPasos(`${this.traduccion[idioma].comentarios}`, `${this.traduccion[idioma].desComentarios}`, '#comentarios', 'left', 2);

      this.TourGuideService.añadirPasos(`${this.traduccion[idioma].rechazar}`, `${this.traduccion[idioma].desRechazar}`, '#rechazar', 'left', 2);
    }
    if (this.isApprover) {
      this.TourGuideService.añadirPasos(`${this.traduccion[idioma].aprobar}`, `${this.traduccion[idioma].desAprobar}`, '#aprobar', 'left', 2);
    } else {
      this.TourGuideService.añadirPasos(`${this.traduccion[idioma].firmar}`, `${this.traduccion[idioma].desFirmar}`, '#firmar', 'left', 2);
      this.TourGuideService.añadirPasos(`${this.traduccion[idioma].firmarMasivo}`,`${this.traduccion[idioma].desFirmarMasivo}`,'#firmarMasivo','left',2);
    }
    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].excel}`, `${this.traduccion[idioma].desExcel}`, '#excel', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].csv}`, `${this.traduccion[idioma].desCSV}`, '#csv', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].documentos}`, `${this.traduccion[idioma].desDocumentos}`, '#documentos', 'bottom', 3);

  }

}
