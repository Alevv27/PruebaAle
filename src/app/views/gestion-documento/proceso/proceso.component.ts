import { Component, OnInit, ViewChild } from "@angular/core";
import { MatDialogRef, MatDialog } from "@angular/material/dialog";
import { FormBuilder,Validators,FormGroup,FormControl } from "@angular/forms";
import { MatTableDataSource } from "@angular/material/table";
import { SelectionModel } from "@angular/cdk/collections";
import { MatPaginator } from "@angular/material/paginator";
import { MatSort } from "@angular/material/sort";
import { FileUploader,FilterFunction,FileItem,FileLikeObject,FileUploaderOptions } from "ng2-file-upload";
import { NotificacionService } from "app/services/softnet/notificacion.service";
import { ProcesoPopupComponent } from "./proceso-popup/proceso-popup.component";
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";
import { environment } from "../../../../environments/environment";
import { ToastService } from "app/shared/services/toast-service";
import { ColumnMode } from "@swimlane/ngx-datatable";
import { ParametroService } from "app/services/softnet/parametro.service";
import { ConfirmPopupComponent } from "app/views/utils/confirm-popup/confirm-popup.component";
import { language } from "app/shared/language/language.properties";
import { LoggerService } from "app/services/softnet/logger.service";
import { LocalStoreService } from "app/shared/services/local-store.service";
import { JwtAuthService } from "app/shared/services/auth/jwt-auth.service";

const fileTypeSupporteds: string[] = ["application/pdf"];
const fileTypeNotSupported: string[] = ["application/javascript","application/x-sh","application/bat","application/octet-stream","application/x-msdownload",];
const DEFAUT_MAX_SIZE: number = 10485760;

@Component({
  selector: "app-proceso",
  templateUrl: "./proceso.component.html",
  styleUrls: ["./proceso.component.css"],
})
export class ProcesoComponent implements OnInit {
  maxCaracteresTitulo = 0;
  maxCaracteresDescrip = 0;

  ColumnMode = ColumnMode;
  horizontalScrollbar: boolean = true;

  public uploader: FileUploader;
  public hasBaseDropZoneOver: boolean = false;

  public itemForm: FormGroup;

  listaTipoDocumento: any[] = [];

  param;
  notif;

  listaIntegrante: any[] = [];

  listaDocumentos: any[] = [];

  listaTipoEmpresas;

  languages: any = [];

  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort: MatSort;

  selection3 = new SelectionModel<any[]>(false, []);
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

  dataSource = new MatTableDataSource<any[]>([]);
  maxSize: number;
  allowedCharacters:string; //caracteres permitidos

  constructor(
    private loader: AppLoaderService,
    private dialog: MatDialog,
    private notificacionService: NotificacionService,
    private fb: FormBuilder,
    private toastService: ToastService,
    private parametroService: ParametroService,
    private matDialog: MatDialog,
    private log: LoggerService,
    private localStorage: LocalStoreService,
    private jwtAuthService: JwtAuthService,
  ) {}

  ngOnInit() {
    this.param = {};
    this.notif = {
      titulo: "",
      minimoFirmantes: 0,
      timeout: 1,
      aplicaQR: false,
      comentario: "",
    };
    this.configLanguage();
    this.horizontalScrollbar = window.innerWidth < 599;
    this.maxSize = DEFAUT_MAX_SIZE;
    this.limpiarCampos();
    this.buildItemForm();
    this.listarTipoDocumento();
    this.dataSource.paginator = this.paginator;
    this.limpiarIntegrantes();
    this.getFileParameters();
  }

  configLanguage() {
    this.languages = language;
  }

  private buildItemForm() {
    this.itemForm = new FormGroup({codigoUsuario: new FormControl("", Validators.required),});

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

  getFileParameters() {
    this.parametroService.fileParametros().subscribe(
      (response) => {
        if (response.estado) {
          this.maxSize = response.maxSize;
          this.allowedCharacters = response.allowedCharacters;
          this.maxCaracteresTitulo = response.maxCharTitulo;
          this.maxCaracteresDescrip = response.maxCharDescrip;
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



  private crearFileUploader() {
    let procesoComponent = this;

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

    let filterTypeNotSupported: FilterFunction = {
      name: "fileTypeSupportedFilter",
      fn: function (file) {
        if (file != null) {
          for (let fileTypeSupported of fileTypeNotSupported) {
            if (file.type === fileTypeSupported) return false;
          }
          return true;
        }
        return false;
      },
    };

    let filterNotRepeat: FilterFunction = {
      name: "fileNotRepeat",
      fn: function (file: FileLikeObject) {
        let repeted: boolean = false;
        
        for (let documento of procesoComponent.listaDocumentos) {
          if (file.name == documento.nombre_documento) {
            repeted = true;
            break;
          }
        }
        return !repeted;
      },
    };

    let filterMaxSize: FilterFunction = {
      name: "filterMaxSize",
      fn: function (file: FileLikeObject) {
        let totalSize: number = 0;
        for(let documento of procesoComponent.listaDocumentos)
          totalSize += documento.size;

        return totalSize + file.size <= procesoComponent.maxSize;
      }
    }

    let filterAllowedCharacters: FilterFunction = {
      name: "filterAllowedCharacters",
      fn: function (file: FileLikeObject) {
        if (file != null) {
          let cadena = file.name;
          let regex = new RegExp(procesoComponent.allowedCharacters);

           return regex.test(cadena);
        }
        return false;
      },
    };

    this.uploader = new FileUploader({
      url: `${environment.api.url}file/data-entry/upload`,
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
      filters: [
        filterTypeNotSupported,
        filterNotRepeat,
        filterMaxSize,
        filterAllowedCharacters,
      ],
    });

    this.uploader.onBeforeUploadItem = (file: FileItem) => {
      let documento = {
        nombre_documento: file._file.name,
        size: file._file.size,
        isSuccess: file.isSuccess,
        isCancel: file.isCancel,
        isError: file.isError,
        nom_tipo_documento: file._file.type,
        tipo_documento:
          file._file.type.search("pdf") > -1
            ? this.listaTipoDocumento[this.listaTipoDocumento.length - 1]
                .codigo || 0
            : this.listaTipoDocumento[1].codigo,
        documentos: null, // Base64Binary
        progress: file.progress,// Obtener bytes
      };

      this.listaDocumentos.push(documento);
    }

    this.uploader.onProgressItem = (file: FileItem, progress: any) => {
      let documento = this.listaDocumentos.find((documento) => {
        return documento.nombre_documento == file._file.name;
      });

      if(documento) {
        documento.isSuccess = file.isSuccess;
        documento.isCancel = file.isCancel;
        documento.isError = file.isError;
        documento.progress = progress;
      }
    };

    this.uploader.onSuccessItem = (file: FileItem) => {
      let documento = this.listaDocumentos.find((documento) => {
        return documento.nombre_documento == file._file.name;
      });

      if(documento) {
        documento.isSuccess = file.isSuccess;
        documento.isCancel = file.isCancel;
        documento.isError = file.isError;
        documento.progress = file.progress;
      }
    };

    this.uploader.onErrorItem = (file, response, status, header) => {
      this.log.debug(`Error al subir documento: `, file, response, status, header);

      for (let documento of this.listaDocumentos) {
        if (documento.nombre_documento == file._file.name) {
          this.log.debug(`Eliminando documento ${file._file.name}...`)
          this.eliminarDocumento(documento);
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
        case "filterAllowedCharacters":
          this.toastService.showWarning("El archivo " + file.name +" tiene caracteres especiales restringidos en el nombre.","Advertencia");
          break;
        default:
          this.toastService.showWarning("Archivo restringido", "Advertencia");
      }
    };
  }

  quitarDocumento(documento) {
    const matDialogRef: MatDialogRef<any> = this.matDialog.open(
      ConfirmPopupComponent,
      {
        data: {
          title: "Quitar documento",
          mensaje:"¿Está seguro que desea quitar el documento " +documento.nombre_documento +"?",
        },
      }
    );

    matDialogRef.afterClosed().subscribe((eliminar) => {
      if (eliminar) this.eliminarDocumento(documento)
    });
  }

  private limpiarIntegrantes() {
    this.listaIntegrante = [];
    this.dataSource.data = [];
  }

  private eliminarDocumento(documento) {
    var i = this.listaDocumentos.indexOf(documento);
    if (i !== -1) this.listaDocumentos.splice(i, 1);
  }

  private limpiarListas() {
    this.listaIntegrante.splice(0,this.listaIntegrante.length);
    this.dataSource.data.splice(0,this.dataSource.data.length);
    this.listaDocumentos.splice(0,this.listaDocumentos.length);
  }

  private listarTipoDocumento() {
    this.notificacionService.listarDocumento().subscribe((data) => {
      this.listaTipoDocumento = data;
    });
  }

  openAgregarIntegrante(idProvider) {
    let dialogRef: MatDialogRef<any> = this.dialog.open(ProcesoPopupComponent, {
      width: "650px",
      disableClose: true,
      data: {
        title: "Nuevo Integrante",
        listTipoEmpresa: this.listaTipoEmpresas,
        idProvider: idProvider,
      },
    });

    dialogRef.afterClosed().subscribe((res) => {
      if (res) {
        this.loader.open();
        this.agregarIntegrante(res.listaUsuarios);
        this.cargarListaIntegrantes();
        this.loader.close();
      }
    });
  }

  private agregarIntegrante(listNuevosIntegrantes) {
    if (listNuevosIntegrantes != null && listNuevosIntegrantes.length > 0) {
      for (let nuevoIntegrante of listNuevosIntegrantes) {
        let repetido = false;

        for (let integrante of this.listaIntegrante) {
          if (nuevoIntegrante.codigoUsuario == integrante.codigoUsuario
            && nuevoIntegrante.codigoEmpresa == integrante.codigoEmpresa) {
            repetido = true;
            break;
          }
        }
        if (!repetido) {
          nuevoIntegrante.nroSecuencia = 1;
          if (nuevoIntegrante.listaPerfil.length == 1)
            nuevoIntegrante.tipoUsuario = nuevoIntegrante.listaPerfil[0].codigo;
          this.listaIntegrante.push(nuevoIntegrante);
        }
      }
    }
  }

  private cargarListaIntegrantes() {
    this.dataSource.data = this.listaIntegrante;
    this.listaIntegrante = [...this.listaIntegrante];
  }

  guardar() {
    if (this.validarNotificacion()) {
      this.param = {
        codigoUsuario: 1,
        notificacion: {
          titulo: this.notif.titulo,
          comentario: this.notif.comentario,
          timeout: 0,
          unidad_tiempo: 1,
          aplicaQR: this.notif.aplicaQR,
        },
        notificacionUsuario: { codigoEmpresa: 0, tipo_usuario: 0 },
        listaintegran: this.listaIntegrante,
        documentos: this.listaDocumentos,
      };
      this.loader.open();

      this.notificacionService.registrar(this.param).subscribe(
        (next: any) => {
          this.loader.close();
          if (next.estado) {
            this.toastService.showSuccess(next.mensaje, "Éxito");
            this.limpiarCampos();
          } else {
            this.toastService.showError(next.mensaje, "Error");
          }
        },
        (err) => {
          this.loader.close();
          this.toastService.showError("Error de conexión. Intentelo más tarde.","Error");
          console.log("Error: ", err.message);
        }
      );
    }
  }

  obtenerListaDocumentos(): any[] {
    return this.listaDocumentos;
  }

  validarNotificacion(): boolean {
    if (this.notif.titulo.length > 0) {
      if (this.listaDocumentos.length > 0) {
        if (this.listaIntegrante.length > 0) {
          let prefilesSeleccionado: boolean = true;

          for (let integrante of this.listaIntegrante) {
            if (integrante.tipoUsuario == null) {
              prefilesSeleccionado = prefilesSeleccionado && false;
              this.toastService.showWarning("No se ha eligido un perfil para el integrante " +integrante.nombreCompleto,"Advertencia");
            }
            if (integrante.correo == null || integrante.correo == "") {
              prefilesSeleccionado = prefilesSeleccionado && false;
              this.toastService.showWarning("Debe ingresar un correo para el integrante " +integrante.nombreCompleto,"Advertencia");
            }
            if (integrante.nroSecuencia == null || integrante.nroSecuencia == "") {
              prefilesSeleccionado = prefilesSeleccionado && false;
              this.toastService.showWarning("Debe ingresar una secuencia para el integrante " +integrante.nombreCompleto,"Advertencia");
            }
          }

          if (prefilesSeleccionado) {
            let tiposDocumentoSeleccionados: boolean = true;

            for (let documento of this.listaDocumentos) {
              if (documento.tipo_documento < 1) {
                tiposDocumentoSeleccionados =
                  tiposDocumentoSeleccionados && false;
                this.toastService.showWarning("No se ha elegido el tipo de archivo para el archivo " +documento.nombre_documento,"Advertencia");
              }
            }
            if (tiposDocumentoSeleccionados) {
              return true;
            }
          }
        } else
          this.toastService.showWarning("Ningun integrante agregado","Advertencia");
      } else {
        this.toastService.showWarning("Ningun documento cargado","Advertencia");
      }
    } else
      this.toastService.showWarning("El titulo no puede ser vacio","Advertencia");
    return false;
  }

  limpiarCampos() {
    this.notif = {
      titulo: "",
      minimoFirmantes: 0,
      timeout: 1,
      aplicaQR: false,
      comentario: "",
    };
    this.listaDocumentos.splice(0, this.listaDocumentos.length);
    this.dataSource.data.splice(0, this.dataSource.data.length);
    this.listaIntegrante.splice(0, this.listaIntegrante.length);
  }

  quitarIntegrante(integrante) {
    let nuevosIntegrantes: any[] = [];
    for (let integranteAntiguo of this.listaIntegrante) {
      if (integrante.codigoUsuario != integranteAntiguo.codigoUsuario)
        nuevosIntegrantes.push(integranteAntiguo);
    }
    this.listaIntegrante = nuevosIntegrantes;
    this.cargarListaIntegrantes();
  }

  nofijarInformado(row){
    row.firmaSinLogin=0;
    return false;
  }
}
