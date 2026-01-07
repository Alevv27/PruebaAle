import { Component, OnInit, ViewChild } from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { NotificacionService } from "app/services/softnet/notificacion.service";
import { parametro } from "app/shared/util/parametros";
import { LocalStoreService } from "app/shared/services/local-store.service";
import { JwtAuthService } from "../../../shared/services/auth/jwt-auth.service";
import { MatDialog, MatDialogRef } from "@angular/material/dialog";
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";
import { ProcesoDetallePopupComponent } from "../component/proceso-detalle-popup/proceso-detalle-popup.component";
import { VerDocumentoPopupComponent } from "../component/ver-documento-popup/ver-documento-popup.component";
import { RechazarProcesoPopupComponent } from "../component/rechazar-proceso-popup/rechazar-proceso-popup.component";
import { CertificadoService } from "app/services/softnet/certificado.service";
import { DescargarDocumentosComponent } from "../component/descargar-documentos/descargar-documentos.component";
import { ToastService } from "app/shared/services/toast-service";
import { ColumnMode, SelectionType } from "@swimlane/ngx-datatable";
import { HostListener } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { DownloadUtil } from "app/shared/util/download-util";
import { FirmarHsmPopupComponent } from "../pendiente/firmar-hsm-popup/firmar-hsm-popup.component";
import { MenuService } from "app/services/softnet/menu.service";
import { ConfiguracionFirmaComponent } from "../pendiente/configuracion-firma/configuracion-firma.component";
import { ComentariosComponent } from "../pendiente/comentarios/comentarios.component";
import { TourGuideService } from "app/shared/services/tour-guide.service";
import { TranslateService } from '@ngx-translate/core';
import { aprobar } from "app/shared/language/traducciones.properties";

@Component({
  selector: "app-aprobar",
  templateUrl: "./aprobar.component.html",
  styleUrls: ["./aprobar.component.css"],
})
export class AprobarComponent implements OnInit {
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
  tipoCertificado = null;
  empresa: any = {}

  // Varibles para la paginacion
  page: number = 1;
  size: number = 10;
  totalElements: number = 0;

  isApprover: boolean = true;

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
  traduccion = aprobar;

  constructor(
    private certificadoService: CertificadoService,
    private dialog: MatDialog,
    private loader: AppLoaderService,
    public localStorage: LocalStoreService,
    public notificacionService: NotificacionService,
    private toastService: ToastService,
    private activatedRoute: ActivatedRoute,
    private menuService: MenuService,
    private TourGuideService:TourGuideService,
    public translate: TranslateService,
  ) {
    this.getScreenSize();
  }

  ngOnInit(): void {
    if (window.innerWidth <= 599) this.size = 5;
    else this.size = 10;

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

  private evaluarURL() {
    let codNotificacion = this.activatedRoute.snapshot.queryParams["codNotificacion"];
    let codEmpresa = this.activatedRoute.snapshot.queryParams["codEmpresa"];

    if (codNotificacion && codEmpresa) {
      this.openNotificacion = true;
      this.codigoNotificacion = codNotificacion;
      for (let empresa of this.empresas)
        if (empresa.codigoEmpresa == codEmpresa) {
          this.selectedEmpresa = empresa;
          break;
        }
    }
  }

  private listar() {
    this.notificacionParametro.codigoUsuario = 0;
    this.notificacionParametro.codigoEmpresa = this.selectedEmpresa.codigoEmpresa;
    this.notificacionParametro.estadoNotificacion =
      parametro.estadoNotificacion.aprobador;

    this.loading = true;

    this.notificacionService
      .listar(this.page - 1, this.texto, this.notificacionParametro, false, this.size)
      .subscribe(
        (pagina) => {
          this.loading = false;

          this.totalElements = pagina.totalElements;
          this.dataSource.data = pagina.content;

          if (this.openNotificacion) {
            if (pagina.content && pagina.content.length > 0) {
              for (let notificacion of pagina.content) {
                if (
                  notificacion.codigoNotificacion == this.codigoNotificacion
                ) {
                  this.verDetalleProceso(notificacion);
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
    this.texto = event.target.value.toLowerCase();
    this.page = 1;
    this.listar();
  }

  changePageTable(event) {
    this.page = event.page;
    this.listar();
  }

  aprobar() {
    if (this.selected.length < 1) {
      this.toastService.showWarning(
        "Debe seleccionar al menos una notificacion",
        "Advertencia"
      );
      return;
    }

    this.param.codigoUsuario = 0;
    this.param.codEmpresaFirma = this.selectedEmpresa.codigoEmpresa;
    this.param.notificaciones = this.selected;

    let title = !this.isApprover ? "Firma Digital" : "Aprobar Documentos";
    let dialogRef: MatDialogRef<any> = this.dialog.open(
      FirmarHsmPopupComponent,
      {
        width: "469px",
        disableClose: true,
        data: {
          title: title,
          param: this.param,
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
        this.listar();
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

  listarCertificado() {
    this.certificadoService
      .listar()
      .subscribe((res) => {
        this.tipoCertificado = res.origenEstado;
        // console.log("listando modelos", res.content);
        //   this.dataSource.data = res.listaCertificado;
        // this.tipoOrigen.clienteChecked=res.origenEstado==parametro.firma.certificadoToken?true:false
        //console.log(" estado certificado", this.tipoCertificado );
      });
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
    this.param.codigoUsuario = 0;
    this.param.codEmpresaFirma = this.selectedEmpresa.codigoEmpresa;
    this.param.notificaciones = [data];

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
          param: this.param,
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
        if (response) this.listar();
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
        width: "850px",
        height: "250px",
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

  onSelect({ selected }) {
    this.selected.splice(0, this.selected.length);
    this.selected.push(...selected);
  }

  verConfiguracionFima() {
    this.dialog.open(ConfiguracionFirmaComponent, {
      disableClose: true,
      data: {
        aprobar: true,
      }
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

  startTour() {
    this.guia();
    this.TourGuideService.startTour();
  }

  guia() {
    const idioma = this.localStorage.getItem('idioma');
    this.TourGuideService.buttonTranslate(idioma);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].configurar}`,`${this.traduccion[idioma].desConfigurar}`,'#configurar','left',1);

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
    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].aprobar}`, `${this.traduccion[idioma].desAprobar}`, '#aprobar', 'left', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].excel}`, `${this.traduccion[idioma].desExcel}`, '#excel', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].csv}`, `${this.traduccion[idioma].desCSV}`, '#csv', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].documentos}`, `${this.traduccion[idioma].desDocumentos}`, '#documentos', 'bottom', 3);
  }
}
