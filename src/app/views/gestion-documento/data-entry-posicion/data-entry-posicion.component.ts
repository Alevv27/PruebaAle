import { SelectionModel } from "@angular/cdk/collections";
import { Component, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { MatDialog, MatDialogRef } from "@angular/material/dialog";
import { MatPaginator } from "@angular/material/paginator";
import { MatSort } from "@angular/material/sort";
import { MatTableDataSource } from "@angular/material/table";
import { TranslateService } from "@ngx-translate/core";
import { ColumnMode } from "@swimlane/ngx-datatable";
import { ConfiguracionFirmaUsuarioService } from "app/services/softnet/configuracion-firma-usuario.service";
import { NotificacionService } from "app/services/softnet/notificacion.service";
import { ParametroService } from "app/services/softnet/parametro.service";
import { language } from "app/shared/language/language.properties";
import { ConfiguracionFirmaUsuario } from "app/shared/models/ConfiguracionFirmaUsuario";
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";
import { LocalStoreService } from "app/shared/services/local-store.service";
import { ToastService } from "app/shared/services/toast-service";
import { ConfirmPopupComponent } from "app/views/utils/confirm-popup/confirm-popup.component";
import { environment } from "environments/environment";
import { FileItem, FileLikeObject, FileUploader, FileUploaderOptions, FilterFunction } from "ng2-file-upload";
import { ConfigurarFirmaComponent } from '../configurar-firma/configurar-firma.component';
import { ProcesoPopupComponent } from "../proceso/proceso-popup/proceso-popup.component";
import { JwtAuthService } from "app/shared/services/auth/jwt-auth.service";
import { LoggerService } from "app/services/softnet/logger.service";
import { TourGuideService } from "app/shared/services/tour-guide.service";
import { dataEntry } from "app/shared/language/traducciones.properties";
import { ConfigDefectoService } from "app/services/softnet/config-defecto.service";
import { ConfigDefectoUsuarioService } from "app/services/softnet/config-defecto-usuario.service";
import { DataentryService } from 'app/services/softnet/dataentry.service'; // ruta que uses
import { forkJoin, of } from 'rxjs';
import { catchError, map,switchMap ,finalize } from 'rxjs/operators';
const fileTypeSupporteds: string[] = [
  "application/pdf",
  "application/msword", // .doc
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
  "application/vnd.ms-excel", // .xls
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
  "application/vnd.ms-powerpoint", // .ppt
  "application/vnd.openxmlformats-officedocument.presentationml.presentation" // .pptx
];
const fileTypeNotSupported: string[] = [
    "application/javascript",
    "application/x-sh",
    "application/bat",
    "application/octet-stream",
    "application/x-msdownload",
];
const DEFAUT_MAX_SIZE: number = 10485760;

@Component({
    selector: 'data-entry-posicion',
    templateUrl: 'data-entry-posicion.component.html',
    styleUrls: ['./data-entry-posicion.component.css']
})
export class DataEntryPosicionComponent implements OnInit {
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
    listaUbicaciones = [];
    listaIntegrantesConfiguracion: any[] = [];
    listaConfiguracion: ConfiguracionFirmaUsuario[] = [];
    listaDocumentos: any[] = [];
    listaTipoEmpresas;
    languages: any = [];
    mostrarListaDocs = false;
    readonly MAX_PREVIEW = 0;
    private _lastLoadingTime: number | null = null;
    readonly STABLE_MS = 2000;
    selectedTipoDocumentoGlobal: number | null = null;

    listaConfiguracionDefecto: any[] = [];
    selectedConfigId: number | null = null;
   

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
    allowedCharacters:string;
    listaIntegranteAuth: any[] = [];
    traduccion=dataEntry;
     private empresasById: Record<number, string> = {};
    constructor(
        private loader: AppLoaderService,
        private dialog: MatDialog,
        private notificacionService: NotificacionService,
        private fb: FormBuilder,
        private toastService: ToastService,
        private parametroService: ParametroService,
        private matDialog: MatDialog,
        public translate: TranslateService,
        private configuracionFirmaUsuarioService: ConfiguracionFirmaUsuarioService,
        private localStorage: LocalStoreService,
        private jwtAuthService: JwtAuthService,
        private log: LoggerService,
        private TourGuideService: TourGuideService,
        private maeCfgSrv: ConfigDefectoService,
        private detCfgSrv: ConfigDefectoUsuarioService,
          private dataSrv: DataentryService,      
    ) { }

    ngOnInit(): void {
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
        this.getFileParameters();
        this.limpiarIntegrantes();
        this.initTest();
        this.cargarConfiguracionesDefecto();
    }


    getFileParameters() {
        this.parametroService.fileParametros().subscribe(
          (response) => {
            if (response.estado) {
              this.maxSize = response.maxSize;
              this.allowedCharacters = response.allowedCharacters;
              this.maxCaracteresTitulo=response.maxCharTitulo;
              this.maxCaracteresDescrip=response.maxCharDescrip;
              this.listaUbicaciones=response.listaUbicacionesFirma;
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


    private buildItemForm() {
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
          fn: function (file: FileLikeObject, options: FileUploaderOptions) {
            let repeted: boolean = false;
            for (let documento of options.additionalParameter.listDocumentos) {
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
          fn: function (file: FileLikeObject, options: FileUploaderOptions) {
            let totalSize: number = 0;
            for (let documento of options.additionalParameter.listDocumentos)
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
            tipo_documento: this.selectedTipoDocumentoGlobal
            ? this.selectedTipoDocumentoGlobal:
              file._file.type.search("pdf") > -1
                ? this.listaTipoDocumento[this.listaTipoDocumento.length - 1]
                    .codigo || 0
                : this.listaTipoDocumento[1].codigo,
            documentos: null, // Base64Binary
            contenido: null,
            progress: file.progress,// Obtener bytes
          };
    
          this.listaDocumentos.push(documento);

          let fileReader = new FileReader();
          fileReader.readAsDataURL(file._file);

          fileReader.onloadend = () => {
              const base64String: string = (fileReader.result as string).match(
                  /.+;base64,(.+)/
              )[1];

              documento.documentos = base64String;
              documento.contenido = base64String;
          };
        };
    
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
                    mensaje:
                        "¿Está seguro que desea quitar el documento " +
                        documento.nombre_documento +
                        "?",
                },
            }
        );
        matDialogRef.afterClosed().subscribe((eliminar) => {
            if (eliminar) {
                var i = this.listaDocumentos.indexOf(documento);
                if (i !== -1) this.listaDocumentos.splice(i, 1);
                this.actualizarFirmasEnDoc(documento);
            }
        });
    }

    // VIPPINN

   configurarFirma(documento: any) {
  // recrear la lista autorizada en cada apertura: solo 1 y 2
  this.listaIntegranteAuth = (this.listaIntegrante || []).filter(u => [1, 6].includes(+u.tipoUsuario));

  const dialogRef: MatDialogRef<any> = this.dialog.open(ConfigurarFirmaComponent, {
    height: '98%',
    maxHeight: '98%',
    disableClose: true,
    panelClass: 'dialog-ver-documento',
    data: {
      title: 'title',
      payload: documento,
      integrantes: this.listaIntegranteAuth,                 // <- incluye firmantes y verificadores
      firmas: this.listaFirmasEnDocumento(documento),
      listaUbicaciones: this.listaUbicaciones
    }
  });

  dialogRef.afterClosed().subscribe((param) => {
    if (param === false) {
      this.toastService.showWarning('Operación de configuración de firmas cancelada.', 'Operación Cancelada');
      return;
    }
    if (!Array.isArray(param)) return;

    this.actualizarFirmasEnDoc(documento);

    if (param.length === 0) {
      if (this.listaIntegrantesConfiguracion.length === 0) {
        this.toastService.showInfo('Sin firmas', 'Atención');
      } else {
        this.toastService.showSuccess('Se borraron las firmas en: ' + documento.nombre_documento, 'Éxito');
      }
      return;
    }

    for (const f of param) this.listaIntegrantesConfiguracion.push(f);
    this.toastService.showSuccess(
      'Configuraciones de firmas en ' + documento.nombre_documento + ' agregadas correctamente',
      'Éxito'
    );
  });
}

    existePosicionFirmaManual(): boolean {
        if(this.listaIntegrante.some(i => i.posicionFirma && i.posicionFirma !== 'NN')){
            this.listaIntegrantesConfiguracion = [];
            return true;
        }

        return false;
    }

    //VIPPINN

    private limpiarIntegrantes() {
        this.listaIntegrante = [];
        this.dataSource.data = [];
    }
     private limpiarFirmas() {
        this.listaIntegrantesConfiguracion = [];
    }

    private actualizarFirmasEnDoc(documento) {
        let redFirmas: any[] = []; //reduccion de firmas
        for (const actFirma of this.listaIntegrantesConfiguracion) {
            if (actFirma.nombre_documento != documento.nombre_documento) {
                redFirmas.push(actFirma);
            }
        }
        this.listaIntegrantesConfiguracion = redFirmas;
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
                this.verificarAutorizados(res.listaUsuarios);

                this.loader.close();
            }
        });
    }

    private agregarIntegrante(listNuevosIntegrantes) {
        if (listNuevosIntegrantes != null && listNuevosIntegrantes.length > 0) {
            for (let nuevoIntegrante of listNuevosIntegrantes) {
                let repetido = false;

                for (let integrante of this.listaIntegrante) {
                    if (nuevoIntegrante.codigoUsuario == integrante.codigoUsuario) {
                        repetido = true;
                        break;
                    }
                }

                if (!repetido) {
                    nuevoIntegrante.nroSecuencia = 1;

                    if (nuevoIntegrante.listaPerfil.length === 1)
                        nuevoIntegrante.tipoUsuario = nuevoIntegrante.listaPerfil[0].codigo;

                    nuevoIntegrante.paginaFirma = 'PRIMERA';
                    nuevoIntegrante.paginasPersonalizadas = [];
                    nuevoIntegrante.paginasPersonalizadasString = '';
                    nuevoIntegrante.firmaSinLogin = 0;
                    this.listaIntegrante.push(nuevoIntegrante);
                }
            }
        }
    }

    private verificarAutorizados(listNuevosIntegrantes) {
        if (listNuevosIntegrantes != null && listNuevosIntegrantes.length > 0) {
            for (let nuevoIntegrante of listNuevosIntegrantes) {
                let repetido = false;

                for (let integrante of this.listaIntegranteAuth) {
                    if (nuevoIntegrante.codigoUsuario == integrante.codigoUsuario) {
                        repetido = true;
                        break;
                    }
                }
                if (!repetido) {
                    nuevoIntegrante.nroSecuencia = 1;
                    if (nuevoIntegrante.listaPerfil.length == 1) {
                        for (let perfil of nuevoIntegrante.listaPerfil) {
                            if (perfil.codigo != 3) {
                                this.listaIntegranteAuth.push(nuevoIntegrante);
                            }
                        }
                    }
                }
            }
        }
    }

    seleccionPerfil(codigo: number, usuario: any) {
        const tipoAnterior = usuario?.tipoUsuario ?? null;

        usuario.tipoUsuario = codigo;

        const idx = this.listaIntegranteAuth.findIndex(u => u?.codigoUsuario === usuario?.codigoUsuario);
        if (codigo === 6 || codigo === 2) {
            if (idx === -1) this.listaIntegranteAuth.push(usuario);
        } else {
            if (idx > -1) this.listaIntegranteAuth.splice(idx, 1);
        }

        if (tipoAnterior !== null && tipoAnterior == codigo) {
            const totalAntes = this.listaIntegrantesConfiguracion?.length ?? 0;

            this.listaIntegrantesConfiguracion = (this.listaIntegrantesConfiguracion || [])
                .filter(f => f?.codigo_usuario !== usuario?.codigoUsuario);

            const totalDespues = this.listaIntegrantesConfiguracion.length;
            if (totalAntes !== totalDespues) {
                this.toastService?.showInfo?.(
                    `Se limpiaron las firmas de ${usuario?.nombreCompleto || 'el usuario'} por cambio de perfil.`,
                    'Información'
                );
            }

            usuario.posicionFirma = 'NN';
            usuario.paginaFirma = 'PRIMERA';
            usuario.paginasPersonalizadas = [];
            usuario.paginasPersonalizadasString = '';
        }
    }



    private cargarListaIntegrantes() {
        this.dataSource.data = this.listaIntegrante;
        this.listaIntegrante = [...this.listaIntegrante];
    }

    private listaFirmas() {
        return this.listaIntegrantesConfiguracion;
    }

    listaFirmasEnDocumento(documento) {
        let listaFirmasEnDoc: any[] = [];
        for (const firma of this.listaIntegrantesConfiguracion) {
            if (firma.nombre_documento == documento.nombre_documento) {
                listaFirmasEnDoc.push(firma);
            }
        }
        return listaFirmasEnDoc;
    }

    guardar() {
        if (this.validarNotificacion()) {

            if (this.existePosicionFirmaManual()) {
            }

            this.param = {
                codigoUsuario: 1,
                notificacion: {
                    titulo: this.notif.titulo,
                    comentario: this.notif.comentario,
                    timeout: 0,
                    unidad_tiempo: 1,
                    aplicaQR: this.notif.aplicaQR,
                },
                listaintegran: this.listaIntegrante.map(i => ({
                    ...i,
                    posicionFirma: i.posicionFirma ?? 'NN',
                    paginaFirma: i.paginaFirma ?? 'PRIMERA',
                    paginasPersonalizadas: i.paginaFirma === 'PERSONALIZADA' ? i.paginasPersonalizadas : null
                })),
                documentos: this.obtenerListaDocumentos(),
            };
            this.loader.open();
            this.notificacionService.registrar(this.param).subscribe(
                (next: any) => {
                    this.loader.close();
                    if (next.estado) {
                        this.notificacionService
                            .verDetalle(next.codigoNotificacion)
                            .subscribe(async (res) => {
                                let listaDocumentos = res.documentos;
                                for await (const firma of this.listaIntegrantesConfiguracion) {
                                    if (
                                        listaDocumentos.find(
                                            (d) => d.nombre_documento === firma.nombre_documento
                                        ) !== null
                                    ) {
                                        let index = listaDocumentos.indexOf(
                                            listaDocumentos.find(
                                                (d) => d.nombre_documento === firma.nombre_documento
                                            )
                                        );
                                        firma.codigo_documento =
                                            listaDocumentos[index].cod_documento;
                                    }
                                }
                                this.configuracionFirmaUsuarioService
                                    .guardarConfiguracionDeFirmas(this.listaFirmas())
                                    .subscribe((response) => {
                                        this.toastService.showSuccess(next.mensaje, "Éxito");
                                        this.limpiarCampos();
                                        this.limpiarFirmas(); 
                                    });
                            });
                    } else {
                        this.toastService.showError(next.mensaje, "Error");
                    }
                },
                (err) => {
                    this.loader.close();
                    this.toastService.showError(
                        "Error de conexión. Intentelo más tarde.",
                        "Error"
                    );
                    console.log("Error: ", err.message);
                }
            )
        }
    }

    actualizarPaginasPersonalizadas(row: any) {
        const raw = (row.paginasPersonalizadasString || '').trim();

        // Validar que sea una cadena válida de números o rangos como: 1,3-5,7
        const regex = /^(\d+(-\d+)?)(,\d+(-\d+)?)*$/;

        if (regex.test(raw)) {
            row.paginasPersonalizadas = raw;
        } else {
            row.paginasPersonalizadas = null; // o ''
        }
    }

    obtenerListaDocumentos(): any[] {
        this.listaDocumentos.forEach(documento => {
            documento.contenido = '';
            documento.documentos = '';
          });
        return this.listaDocumentos;
    }

    validarNotificacion(): boolean {
        if (this.notif.titulo.trim() != "" && this.notif.titulo.length > 0) {
            if (this.listaDocumentos.length > 0) {
                if (this.listaIntegrante.length > 0) {
                    let prefilesSeleccionado: boolean = true;

                    for (let integrante of this.listaIntegrante) {
                        if (integrante.tipoUsuario == null) {
                            prefilesSeleccionado = prefilesSeleccionado && false;
                            this.toastService.showWarning(
                                "No se ha eligido un perfil para el integrante " +
                                integrante.nombreCompleto,
                                "Advertencia"
                            );
                        }
                        if (integrante.correo == null || integrante.correo == "") {
                            prefilesSeleccionado = prefilesSeleccionado && false;
                            this.toastService.showWarning(
                                "Debe ingresar un correo para el integrante " +
                                integrante.nombreCompleto,
                                "Advertencia"
                            );
                        }
                        if (
                            integrante.nroSecuencia == null ||
                            integrante.nroSecuencia == ""
                        ) {
                            prefilesSeleccionado = prefilesSeleccionado && false;
                            this.toastService.showWarning(
                                "Debe ingresar una secuencia para el integrante " +
                                integrante.nombreCompleto,
                                "Advertencia"
                            );
                        }
                        if (integrante.paginaFirma === 'PERSONALIZADA') {
                            if (!integrante.paginasPersonalizadas || integrante.paginasPersonalizadas.length === 0) {
                                prefilesSeleccionado = false;
                                this.toastService.showWarning(
                                "Debe indicar al menos una página válida para el integrante " +
                                integrante.nombreCompleto,
                                "Advertencia"
                                );
                            }
                        }
                    }

                    if (prefilesSeleccionado) {
                        let tiposDocumentoSeleccionados: boolean = true;

                        for (let documento of this.listaDocumentos) {
                            if (documento.tipo_documento < 1) {
                                tiposDocumentoSeleccionados =
                                    tiposDocumentoSeleccionados && false;
                                this.toastService.showWarning(
                                    "No se ha elegido el tipo de archivo para el archivo " +
                                    documento.nombre_documento,
                                    "Advertencia"
                                );
                            }
                        }

                        if (tiposDocumentoSeleccionados) {
                            return true;
                        }
                    }
                } else
                    this.toastService.showWarning(
                        "Ningun integrante agregado",
                        "Advertencia"
                    );
            } else {
                this.toastService.showWarning(
                    "Ningun documento cargado",
                    "Advertencia"
                );
            }
        } else
            this.toastService.showWarning(
                "El titulo no puede ser vacio",
                "Advertencia"
            );

        return false;
    }

    limpiarCampos() {
        if(environment.production || environment.qa) {
            this.notif = {
                titulo: "",
                minimoFirmantes: 0,
                timeout: 1,
                aplicaQR: false,
                comentario: "",
            };
            
            this.listaIntegrante = [];
            this.listaIntegranteAuth.splice(0, this.listaIntegranteAuth.length);
        }

        this.listaDocumentos.splice(0, this.listaDocumentos.length);
        this.dataSource.data.splice(0, this.dataSource.data.length);
    }

    quitarIntegrante(integrante) {
        const matDialogRef: MatDialogRef<any> = this.matDialog.open(
            ConfirmPopupComponent,
            {
                data: {
                    title: "Quitar Integrante",
                    mensaje:
                        "¿Desea quitar al integrante " +
                       integrante.nombreCompleto +
                        "?",
                },
            }
        );
        matDialogRef.afterClosed().subscribe((eliminar) => {
            if (eliminar) {
                let nuevosIntegrantes: any[] = [];
                let nuevosIntegrantesAuth: any[] = [];
                let nuevasFirmas: any[] = [];
        
                for (let integranteAntiguo of this.listaIntegrante) {
                    if (integrante.codigoUsuario != integranteAntiguo.codigoUsuario)
                        nuevosIntegrantes.push(integranteAntiguo);
                }
                this.listaIntegrante = nuevosIntegrantes;
        
                for (let integranteAntiguoAuto of this.listaIntegranteAuth) {
                    if (integrante.codigoUsuario != integranteAntiguoAuto.codigoUsuario)
                        nuevosIntegrantesAuth.push(integranteAntiguoAuto);
                }
                this.listaIntegranteAuth = nuevosIntegrantesAuth;
        
                for (let firma of this.listaIntegrantesConfiguracion) {
                    for (let persona of this.listaIntegrante) {
                        if (firma.codigo_usuario == persona.codigoUsuario) {
                            nuevasFirmas.push(firma);
                        }
                    }
                }
                this.listaIntegrantesConfiguracion = nuevasFirmas;
                this.cargarListaIntegrantes();

            }
        });
    }

    configLanguage() {
        this.languages = language;
    }

    private eliminarDocumento(documento) {
        var i = this.listaDocumentos.indexOf(documento);
        if (i !== -1) this.listaDocumentos.splice(i, 1);

        this.actualizarFirmasEnDoc(documento);
    }

    nofijarInformado(row: any): boolean {
        row.firmaSinLogin = 0;
        return false;
    }

    onToggleSinLogin(row: any, event: any) {
        row.firmaSinLogin = event.checked ? 1 : 0;
    }


    private initTest() {
        if(!environment.production && !environment.qa) {
            this.notif.titulo = 'Prueba Ulima 0'
            this.notif.comentario = 'Este es una descripción de prueba'
        }
    }

    startTour() {
        this.guia();
        this.TourGuideService.startTour();
    }

    get totalDocumentos(): number {
        return this.listaDocumentos?.length ?? 0;
    }

    get documentosPreview() {
        return this.listaDocumentos?.slice(0, this.MAX_PREVIEW) ?? [];
    }

    trackByNombre = (_: number, item: any) => item?.nombre_documento ?? _;

    toggleListaDocs() {
        if (this.verListaDisabled) return;
        this.mostrarListaDocs = !this.mostrarListaDocs;
    }

    get cargandoDocumentos(): boolean {
        const docs = this.listaDocumentos ?? [];
        return docs.some(d => d?.progress < 100 && !d.isCancel && !d.isError);
    }

    get verListaDisabled(): boolean {

        if (this.cargandoDocumentos || this.totalDocumentos === 0) {
            this._lastLoadingTime = null;
            return true;
        }
        
        if (this._lastLoadingTime === null) {
            this._lastLoadingTime = Date.now();
            return true;
        }

        return Date.now() - this._lastLoadingTime < this.STABLE_MS;
    }


    eliminarListaDocumentos() {
        if (this.listaDocumentos.length === 0) { return; }

        const matDialogRef: MatDialogRef<any> = this.matDialog.open(ConfirmPopupComponent, {
            data: {
                title: 'Eliminar lista de documentos',
                mensaje: `¿Desea quitar los ${this.listaDocumentos.length} documentos cargados?`
            }
        });

        matDialogRef.afterClosed().subscribe((acepta) => {
            if (!acepta) { return; }

            this.listaDocumentos.splice(0, this.listaDocumentos.length);
            this.limpiarFirmas()
            this.toastService.showSuccess('Se eliminó la lista de documentos', 'Éxito');

            if (this.mostrarListaDocs) { this.mostrarListaDocs = false; }
        });
    }

    onSeleccionTipoGlobal(codigo: number) {
        this.selectedTipoDocumentoGlobal = codigo;
        this.aplicarTipoDocumentoGlobal();
    }
    aplicarTipoDocumentoGlobal() {
        if (!this.selectedTipoDocumentoGlobal || !this.listaDocumentos?.length) return;
        const tipoGlobal = this.selectedTipoDocumentoGlobal;
        this.listaDocumentos.forEach(doc => {
            if (doc.nombre_documento?.toLowerCase().endsWith('.pdf')) {
                doc.tipo_documento = tipoGlobal;
            }
        });
        this.toastService?.showInfo?.('Tipo aplicado a todos los documentos', 'Información');
    }

   cargarConfiguracionesDefecto() {
    this.maeCfgSrv.listar(0, 100).subscribe({
        next: (rows: any[]) => {
            this.listaConfiguracionDefecto = (rows ?? []).filter(row => row.estado === 1);
        },
        error: () => this.toastService.showError('No se pudo listar configuraciones', 'Error')
    });
}


    private cargarEmpresasCatalogo() {
        return forkJoin([this.dataSrv.listar(false), this.dataSrv.listar(true)]).pipe(
            map(([internas, prov]) => {
                this.empresasById = [...(internas ?? []), ...(prov ?? [])].reduce((acc, e) => {
                    const id = e?.codigoEmpresa ?? e?.codEmpresa;
                    const nombre = e?.razonSocial ?? e?.razon_social ?? e?.nombreEmpresa;
                    if (id && nombre) acc[id] = nombre;
                    return acc;
                }, {} as Record<number, string>);
                return true;
            }),
            catchError(() => {
                this.empresasById = {};
                return of(true);
            })
        );
    }

    private findUsuarioEnPaginas(
        match: (x: any) => boolean,
        paramBase: { texto: string; codigoEmpresa: number },
        page = 0
    ) {
        return this.dataSrv.listarUsuarioEmpresaPaginado({ ...paramBase, page }).pipe(
            switchMap((res: any) => {
                const content = Array.isArray(res?.content) ? res.content : [];
                const user = content.find(match) ?? null;
                const number = res?.number ?? page;
                const last = !!res?.last || (res?.totalPages ?? 0) <= number + 1;
                return (user || last) ? of(user ?? null)
                    : this.findUsuarioEnPaginas(match, paramBase, number + 1);
            }),
            catchError(() => of(null))
        );
    }

    onSeleccionCfgDefecto(codCfg: number) {
        if (!codCfg) return;
        this.selectedConfigId = codCfg;
        this.listaIntegrantesConfiguracion = [];   
        this.listaIntegranteAuth = [];             
        this.listaIntegrante = [];                 
        this.dataSource.data = [];                 
        this.loader.open();

        this.cargarEmpresasCatalogo().pipe(
            switchMap(() => this.detCfgSrv.listarPorConfiguracion(codCfg)),
            map((det: any[] = []) => det
                .filter(d => d.estado != 0)
                .map(d => {
                    const n = (d.nombres ?? '').trim();
                    const a = (d.apellidos ?? '').trim();
                    const full = (d.nombreCompleto ?? `${n} ${a}`.trim()) || '';
                    return {
                        codigoUsuario: d.codUsuario,
                        codigoEmpresa: d.codEmpresa,
                        nombreEmpresa: this.empresasById[d.codEmpresa],
                        tipoUsuario: d.tipUsuario,
                        posicionFirma: d.posicionFirma ?? 'NN',
                        paginaFirma: d.paginaFirma ?? 'PRIMERA',
                        paginasPersonalizadas: d.numeroPagina || '',
                        paginasPersonalizadasString: d.numeroPagina || '',
                        nroSecuencia: d.secuencia ?? 1,
                        firmaSinLogin: d.sinLogin ? 1 : 0,
                        documentoIdentidad: d.documentoIdentidad ?? '',
                        nombres: n,
                        apellidos: a,
                        nombreCompleto: full,
                        nombre: full,       
                        displayName: full,   
                    };
                })
            ),
            switchMap((lista: any[]) => {
                const jobs = lista.map((row, idx) => {
                    const paramBase = { texto: row.documentoIdentidad ?? '', codigoEmpresa: row.codigoEmpresa || 0 };
                    const matcher = (x: any) =>
                        x?.codigoUsuario === row.codigoUsuario ||
                        (!!row.documentoIdentidad && x?.documentoIdentidad === row.documentoIdentidad);

                    return this.findUsuarioEnPaginas(matcher, paramBase).pipe(
                        map(u => ({ idx, u }) as { idx: number; u: any | null }),
                        catchError(() => of({ idx, u: null } as { idx: number; u: any | null }))
                    );
                });

                return jobs.length
                    ? forkJoin(jobs).pipe(
                        map((updates: Array<{ idx: number; u: any | null }>) => {
                            const copia = [...lista];
                            updates.forEach(({ idx, u }) => {
                                if (!u) return;
                                const d = copia[idx];
                                const n = (u.nombres ?? '').trim();
                                const a = (u.apellidos ?? '').trim();
                                const full = (u.nombreCompleto ?? `${n} ${a}`.trim()) || '';
                                d.documentoIdentidad = u.documentoIdentidad ;
                                d.nombres = n || d.nombres;
                                d.apellidos = a || d.apellidos;
                                d.correo = u.correo ;
                                d.listaPerfil = u.listaPerfil ?? [];
                                d.nombreCompleto = full || d.nombreCompleto || '';
                                if (!d.nombre) d.nombre = d.nombreCompleto;
                                if (!d.displayName) d.displayName = d.nombreCompleto;

                                if ((d.tipoUsuario === null || d.tipoUsuario === undefined) &&
                                    Array.isArray(d.listaPerfil) && d.listaPerfil.length === 1) {
                                    d.tipoUsuario = d.listaPerfil[0]?.codigo;
                                }
                            });
                            return copia;
                        })
                    )
                    : of(lista);
            }),
            finalize(() => this.loader.close())
        )
            .subscribe({
                next: (lista) => {
                    this.listaIntegrante = [...lista];
                    this.dataSource.data = this.listaIntegrante;
                    this.listaIntegranteAuth = [];
                    for (const u of this.listaIntegrante) {
                        if ((u.tipoUsuario === null || u.tipoUsuario === undefined) &&
                            Array.isArray(u.listaPerfil) && u.listaPerfil.length === 1) {
                            u.tipoUsuario = u.listaPerfil[0]?.codigo;
                        }
                        if (u?.tipoUsuario !== null && u?.tipoUsuario !== undefined) {
                            this.seleccionPerfil(u.tipoUsuario, u); 
                        }
                    }

                    this.toastService.showSuccess('Configuración aplicada a todos los integrantes', 'Éxito');
                },
                error: () => this.toastService.showError('No se pudo aplicar la configuración', 'Error'),
            });
    }
    guia() {
        const idioma = this.localStorage.getItem('idioma');
        this.TourGuideService.buttonTranslate(idioma);

        this.TourGuideService.añadirPasos(`${this.traduccion[idioma].titulo}`, `${this.traduccion[idioma].desTitulo}`, '#titulo', 'bottom', 1);

        this.TourGuideService.añadirPasos(`${this.traduccion[idioma].descripcion}`, `${this.traduccion[idioma].desDescrip}`, '#descripcion', 'bottom', 2);

        this.TourGuideService.añadirPasos(`${this.traduccion[idioma].aplicarQR}`, `${this.traduccion[idioma].desAplicar}`, '#aplicaQR', 'bottom', 2);

        this.TourGuideService.añadirPasos(`${this.traduccion[idioma].interno}`, `${this.traduccion[idioma].desInterno}`, '#internos', 'left', 5);

        this.TourGuideService.añadirPasos(`${this.traduccion[idioma].externos}`, `${this.traduccion[idioma].desExternos}`, '#externos', 'bottom', 2);

        this.TourGuideService.añadirPasos(`${this.traduccion[idioma].subirDoc}`, `${this.traduccion[idioma].desSubirDoc}`, '#fileUpload', 'right', 5);

        this.TourGuideService.añadirPasos(`${this.traduccion[idioma].registrar}`, `${this.traduccion[idioma].desRegistrar}`, '#guardar', 'top', 3);
    }

}