import { Component, OnInit, ViewChild, HostListener } from "@angular/core";
import { MatDialogRef, MatDialog } from "@angular/material/dialog";
import { FormBuilder, Validators, FormGroup, FormControl } from "@angular/forms";
import { MatTableDataSource } from "@angular/material/table";
import { SelectionModel } from "@angular/cdk/collections";
import { MatPaginator } from "@angular/material/paginator";
import { MatSort } from "@angular/material/sort";
import { FileUploader, FilterFunction, FileItem, FileLikeObject, FileUploaderOptions } from "ng2-file-upload";
import { NotificacionService } from "app/services/softnet/notificacion.service";
import { LocalStoreService } from "app/shared/services/local-store.service";
import { environment } from "../../../../environments/environment";
import { ToastService } from "app/shared/services/toast-service";
import { ColumnMode, SelectionType } from "@swimlane/ngx-datatable";
import { ConfigurarParametroComponent } from "./configurar-parametro/configurar-parametro.component";
import { PortalFirmaService } from "app/services/softnet/portal-firma.service";
import { FirmarHsmPopupComponent } from "app/views/procesos/pendiente/firmar-hsm-popup/firmar-hsm-popup.component";
import { VerDocumentoComponent } from "./ver-documento/ver-documento.component";
import { MenuService } from "app/services/softnet/menu.service";
import { TranslateService } from "@ngx-translate/core";
import { language } from "app/shared/language/language.properties";
import { JwtAuthService } from "app/shared/services/auth/jwt-auth.service";
import { ParametroService } from "app/services/softnet/parametro.service";
import { TourGuideService } from "app/shared/services/tour-guide.service";
import { portalFirmas } from "app/shared/language/traducciones.properties";
import { FirmaMutlipleDocumentoPFComponent } from "app/views/procesos/pendiente/firma-multiple-documento-pf/firma-multiple-documento-pf.component";

const fileTypeSupporteds: string[] = ["application/pdf"];
const DEFAUT_MAX_SIZE: number = 10485760;
const MAX_DOCUMENTS: number = 200;

@Component({
  selector: "app-portal-firmas",
  templateUrl: "./portal-firmas.component.html",
  styleUrls: ["./portal-firmas.component.css"],
})
export class PortalFirmasComponent implements OnInit {
  ColumnMode = ColumnMode;
  SelectionType = SelectionType;
  loading: boolean = false;

  public uploader: FileUploader;
  public hasBaseDropZoneOver: boolean = false;
  maxSize: number;
  allowedCharacters:string;

  public itemForm: FormGroup;

  listaTipoDocumento: any = [];

  notif = {
    titulo: "",
    minimoFirmantes: 0,
    timeout: 1,
    aplicaQR: false,
    comentario: "",
  };

  listaIntegrante: any[] = [];

  listaDocumentos: any[] = [];
  listaDocumentosView: any[] = [];

  listaTipoEmpresas: any[] = [];

  selected: any[] = [];

  param = {
    codigoUsuario: 0,
    codigoEmpresa: 0,
    listaDocumentos: [
      {
        nombre_archivo: "",
        tamano_archivo: "",
        tamano: 0,
        contenido: "",
        tipo_documento: 0,
        codTemp: 0,
        codNotif: 0,
      },
    ],
    pin: "",
  };
  scrHeight: any;
  scrWidth: any;
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort: MatSort;

  displayedColumns: string[] = [
    "documento",
    "nombres",
    "apellidos",
    "correo",
    "entidad",
    "tipoUsuario",
    "secuencia",
    "acciones",
  ];

  dataSource = new MatTableDataSource<any>([]);
  selection = new SelectionModel<any>(true, []);
  user: any = {};
  empresas: any = {};
  idUsuario = 0;
  languages = language
  selectedEmpresa: any;
  configuracion: any;
  listaDocumentosCargados: any[];

  maxDocuments: number;
  limiteAlertado: boolean = false;
  traduccion = portalFirmas;

  constructor(
    private dialog: MatDialog,
    private notificacionService: NotificacionService,
    private fb: FormBuilder,
    private toastService: ToastService,
    private portalFirmaService: PortalFirmaService,
    private localStorage: LocalStoreService,
    private menuService: MenuService,
    private jwtAuthService: JwtAuthService,
    public translate: TranslateService,
    private parametroService: ParametroService,
    private TourGuideService: TourGuideService
  ) {
    let idioma: string = localStorage.getItem("idioma");
    this.translate.use(idioma);
  }

  ngOnInit() {
    this.maxDocuments = MAX_DOCUMENTS;
    this.maxSize = DEFAUT_MAX_SIZE;

    this.buildItemForm();
    this.listadoEmpresas();
    this.listarTipoDocumento();
    this.empresas = this.localStorage.getItem("sociedades");
    if (this.empresas) {
      if (this.empresas.length > 0) this.selectedEmpresa = this.empresas[0];
    } else {
      this.menuService.obtenerSociedades().subscribe(
        (response) => {
          if (response.estado) this.empresas = response.sociedades;
          if (this.empresas.length > 0) this.selectedEmpresa = this.empresas[0];

          this.localStorage.setItem("sociedades", response.sociedades);
        },
        (err) => {
          this.toastService.showError("Error de conexión", "Error");
          console.log("Error: ", err);
        }
      );
    }

    this.dataSource.paginator = this.paginator;

    this.limpiarIntegrantes();
    this.obtenerConfiguracion();

    this.parametroService.fileParametros().subscribe(
      (response) => {
        if (response.estado) {
          this.maxSize = response.maxSize;
          this.allowedCharacters = response.allowedCharacters;
        } else {
          this.toastService.showError(response.mensaje, "Error");
        }
        this.crearFileUploader();
      },
      (err) => {
        console.error("Error: ", err);
        this.crearFileUploader();
      }
    );
  }


  buildItemForm() {
    this.itemForm = new FormGroup({
      codigoUsuario: new FormControl("", Validators.required),
      // ...
    });

    this.itemForm = this.fb.group({
      codigoUsuario: [""],
      idTipoDocumento: ["", Validators.required],
      documentoIdentidad: [""],
      nombres: [""],
      apellidos: [""],
      telefono: [""],
      tipoEmpresa: [] || 0,
    });
  }

  private crearFileUploader() {
    let portalFirmasComponent = this;

    let filterTypeSupported: FilterFunction = {
      name: "fileTypeSupportedFilter",
      fn: function (file) {
        let supported: boolean = false;

        if (file != null) {
          for (let fileTypeSupported of fileTypeSupporteds) {
            if (file.type === fileTypeSupported) {
              supported = true;
              break;
            }
          }
        }

        return supported;
      },
    };

    let filterNotRepeat: FilterFunction = {
      name: "fileNotRepeat",
      fn: function (file: FileLikeObject, options: FileUploaderOptions) {
        let repeted: boolean = false;

        for (let documento of portalFirmasComponent.listaDocumentos) {
          if (file.name == documento.nombre_archivo) {
            repeted = true;
            break;
          }
        }

        return !repeted;
      },
    };

    let filterMaxSize: FilterFunction = {
      name: "filterMaxSize",
      fn: function (file: FileLikeObject, options: FileUploaderOptions) {
        let totalSize: number = 0;
        for (let documento of portalFirmasComponent.listaDocumentos)
          totalSize += documento.size;

        return totalSize + file.size <= options.additionalParameter.maxSize;
      },
    };
  
    let filterAllowedCharacters: FilterFunction = {
      name: "filterAllowedCharacters",
      fn: function (file: FileLikeObject, options: FileUploaderOptions) {
        if (file != null) {
          let cadena = file.name;
          let regex = new RegExp(options.additionalParameter.allowedCharacters);
           return regex.test(cadena);
        }
        return false;
      },
    };

    this.uploader = new FileUploader({
      url: environment.api.url + "file",
      autoUpload: true,
      authToken: `Bearer ${
        this.localStorage.getItem("JWT_TOKEN") ||
        this.localStorage.getItem("JWT_REFRESH_TOKEN")
      }`,
      additionalParameter: {
        listDocumentos: this.listaDocumentos,
        maxSize: this.maxSize,
        allowedCharacters:this.allowedCharacters

      },
      filters: [filterTypeSupported, filterNotRepeat, filterMaxSize,filterAllowedCharacters],
    });

    this.uploader.onBeforeUploadItem = (file: FileItem) => {
      if (this.listaDocumentos.length < this.maxDocuments) {
        let documento = {
          nombre_archivo: file._file.name,
          size: file._file.size,
          isSuccess: file.isSuccess,
          isCancel: file.isCancel,
          isError: file.isError,
          nom_tipo_documento: file._file.type,
          tipo_documento: 0,
          contenido: null,
        };

        let fileReader = new FileReader();
        fileReader.readAsDataURL(file._file);

        fileReader.onloadend = () => {
          const base64String: string = (fileReader.result as string).match(
            /.+;base64,(.+)/
          )[1];

          documento.contenido = base64String;
        };

        this.listaDocumentos.push(documento);
        this.listaDocumentosView = [...this.listaDocumentos];
      } else {
        if (!this.limiteAlertado) {
          this.toastService.showWarning(`No puede subir más de ${this.maxDocuments} documentos a la vez`,"Advertencia");
          this.limiteAlertado = true;
        }
      }
    };

    this.uploader.onProgressItem = (file: FileItem, progress: any) => {
      let documento = this.listaDocumentos.find((documento) => {
        return documento.nombre_archivo == file._file.name;
      });

      if (documento) {
        documento.isSuccess = file.isSuccess;
        documento.isCancel = file.isCancel;
        documento.isError = file.isError;
        documento.progress = progress;
      }
    };

    this.uploader.onSuccessItem = (file: FileItem) => {
      let documento = this.listaDocumentos.find((documento) => {
        return documento.nombre_archivo == file._file.name;
      });

      if (documento) {
        documento.isSuccess = file.isSuccess;
        documento.isCancel = file.isCancel;
        documento.isError = file.isError;
        documento.progress = file.progress;
      }

      this.listaDocumentosCargados = this.listaDocumentos.filter((d) => {
        return d.isSuccess;
      });
    };

    this.uploader.onErrorItem = (file, response, status, header) => {
      for (let documento of this.listaDocumentos) {
        if (documento.nombre_archivo == file._file.name) {
          this.quitarDocumento(documento);
          break;
        }
      }

      if (status == 401) {
        this.jwtAuthService.refreshToken().subscribe((response) => {
          this.uploader.authToken = `Bearer ${
            this.localStorage.getItem("JWT_TOKEN") ||
            this.localStorage.getItem("JWT_REFRESH_TOKEN")
          }`;
          file.upload();
        });
      } else if (status == 415) {
        this.toastService.showError("Formato de documento no admitido");
      } else {
        this.toastService.showError(`Error al subir el archivo ${file._file.name}`,"Error");
      }
    };

    this.uploader.onWhenAddingFileFailed = (
      file: FileLikeObject,
      filter: FilterFunction
    ) => {
      switch (filter.name) {
        case "fileNotRepeat":
          this.toastService.showWarning("No puede subir dos archivos con el mismo nombre: " + file.name,"Advertencia");
          break;
        case "fileTypeSupportedFilter":
          this.toastService.showWarning("El archivo " + file.name + " es de un tipo no soportado.","Advertencia");
          break;
        case "filterMaxSize":
          this.toastService.showWarning("El tamaño en total debe ser menor o igual a " +this.maxSize / 1024 / 1024 +" MB","Advertencia");
          break;
        case "filterMaxDocuments":
          this.toastService.showWarning("No se pudo subir el archivo porque se alcanzó la cantidad máxima (" +MAX_DOCUMENTS +")","Advertencia");
        case "filterAllowedCharacters":
          this.toastService.showWarning("El archivo " +file.name +" tiene caracteres especiales restringidos en el nombre.","Advertencia");
          break;
        default:
          this.toastService.showWarning("Archivo restringido", "Advertencia");
      }
    };
  }

  private obtenerConfiguracion() {
    this.portalFirmaService
      .listar(this.selectedEmpresa?.codigoEmpresa)
      .subscribe(
        (response) => {
          this.configuracion = response;
        },
        (err) => {
          console.error("Error al obtener configuración: ", err);
        }
      );
  }

  quitarDocumento(documento) {
    let doc: any = null;

    doc = this.listaDocumentos.find((docum) => {
      return docum.nombre_archivo == documento.nombre_archivo;
    });

    if (doc) {
      var i = this.listaDocumentos.indexOf(doc);
      if (i !== -1) {
        this.listaDocumentos.splice(i, 1);
        this.listaDocumentosView = [...this.listaDocumentos];
      }
    }
  }

  submit() {}

  limpiarIntegrantes() {
    this.listaIntegrante = [];
    this.dataSource.data = [];
  }

  listarTipoDocumento() {
    this.notificacionService.listarDocumento().subscribe((data) => {
      this.listaTipoDocumento = data;
    });
  }

  firmmar() {
    if (this.selected.length < 1) {
      this.toastService.showWarning(
        "Debe seleccionar al menos un documentos",
        "Advertencia"
      );
      return;
    }

    this.param.codigoUsuario = this.idUsuario;
    this.param.codigoEmpresa = this.selectedEmpresa?.codigoEmpresa;

    let title = "Firma Digital";
    let dialogRef: MatDialogRef<any> = this.dialog.open(
      FirmarHsmPopupComponent,
      {
        width: "469px",
        disableClose: true,
        data: {
          title: title,
          isApprover: false,
          ruc: this.selectedEmpresa,
          empresa: this.selectedEmpresa,
          listaDocumentos: this.selected,
          configuracion: this.configuracion,
          portalFirma: true,
        },
      }
    );

    dialogRef.keydownEvents().subscribe((key) => {
      if (key.keyCode === 27) dialogRef.close();
    });

    dialogRef.afterClosed().subscribe((response) => {
      if (response) {
        // Quitar solo los documentos seleccionados
        this.selected.forEach((documento) => {
          this.quitarDocumento(documento);
        });

        this.selected = [];
      }
    });
  }

  obtenerListaDocumentos(): any[] {
    return this.listaDocumentos;
  }

  limpiarCampos() {
    this.notif = {
      titulo: "",
      minimoFirmantes: 0,
      timeout: 1,
      aplicaQR: false,
      comentario: "",
    };

    this.listaDocumentos = [];
    this.dataSource.data = [];

    this.listaIntegrante = [];
  }

  listadoEmpresas() {
    this.notificacionService.listarEmpresas().subscribe((res) => {});
  }

  verConfiguracionParametro(data: any = {}, isNew?) {
    let title = isNew ? "Firma Digital" : "Actualizar Empresa";
    let dialogRef: MatDialogRef<any> = this.dialog.open(
      ConfigurarParametroComponent,
      {
        minHeight: "78%",
        width: this.scrWidth < 850 ? "80%" : "40%",
        //width: "850px",
        disableClose: true,
        data: {
          title: title,
          payload: this.selectedEmpresa,
          bandeja: true,
          nameBandeja: "PENDIENTE",
        },
      }
    );

    dialogRef.keydownEvents().subscribe((key) => {
      if (key.keyCode === 27) dialogRef.close();
    });

    dialogRef.afterClosed().subscribe((modificado) => {
      this.obtenerConfiguracion(); // Si se modificó la configuracion, obtener la nueva configuración
    });
  }

  visor(data: any = {}, isNew?) {
    let documento = this.listaDocumentos.find((docum) => {
      return docum.nombre_archivo == data.nombre_archivo;
    });

    let dialogRef: MatDialogRef<any> = this.dialog.open(VerDocumentoComponent, {
      width: "850px",
      height: "98%",
      disableClose: true,
      panelClass: "dialog-ver-documento",
      data: {
        title: "title",
        payload: documento,
        codigoUsuario: this.idUsuario,
        codigoEmpresa: this.selectedEmpresa?.codigoEmpresa,
        selectedEmpresa: this.selectedEmpresa,
        ruc: this.selectedEmpresa,
        marcarLectura: false,
      },
    });

    dialogRef.keydownEvents().subscribe((key) => {
      if (key.keyCode === 27) dialogRef.close();
    });

    dialogRef.afterClosed().subscribe((res) => {
      if (res) {
        this.quitarDocumento(documento);
      }
    });
  }

  visor2(data: any = {}, isNew?) {
    let documento = this.listaDocumentos.find((docum) => {
      return docum.nombre_archivo == data.nombre_archivo;
    });

    let documentos=[];
    documentos.push(documento);
    let dialogRef: MatDialogRef<any> = this.dialog.open(FirmaMutlipleDocumentoPFComponent, {
      width: "100%",
      height: "98%",
      disableClose: true,
      panelClass: "dialog-ver-documento",
      data: {
        title: "title",
        documentos: documentos,
        codigoUsuario: this.idUsuario,
        codigoEmpresa: this.selectedEmpresa.codigoEmpresa,
        selectedEmpresa: this.selectedEmpresa,
        ruc: this.selectedEmpresa,
        marcarLectura: false,
        configuracion:this.configuracion
      },
    });

    dialogRef.keydownEvents().subscribe((key) => {
      if (key.keyCode === 27) dialogRef.close();
    });

    dialogRef.afterClosed().subscribe((res) => {
      if (res) {
        this.quitarDocumento(documento);
      }
    });
  }
  onSelect({ selected }) {
    this.selected.splice(0, this.selected.length);
    this.selected.push(...selected);
  }

  startTour() {
    this.guia();
    this.TourGuideService.startTour();
  }

  guia() {
    const idioma = this.localStorage.getItem('idioma');
    this.TourGuideService.buttonTranslate(idioma);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].empresa}`, `${this.traduccion[idioma].desEmpresa}`, '#empresa', 'left', 1);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].confParametros}`, `${this.traduccion[idioma].descConfParametros}`, '#config', 'left', 5);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].subirDoc}`, `${this.traduccion[idioma].desSubirDoc}`, '#fileUpload', 'right', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].visorDoc}`, `${this.traduccion[idioma].desVisorDoc}`, '#fileUpload', 'right', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].firmar}`, `${this.traduccion[idioma].desFirmar}`, '#firmar', 'right', 5);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].firma}`, `${this.traduccion[idioma].desFirma}`, '#firmar', 'right', 6);
  }
}
