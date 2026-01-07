import { Component, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { MatTableDataSource } from "@angular/material/table";
import { ValidarDocumentoService } from "app/services/softnet/validar-documento.service";
import { language } from "app/shared/language/language.properties";
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";
import { ToastService } from "app/shared/services/toast-service";
import { ConfirmPopupComponent } from "app/views/utils/confirm-popup/confirm-popup.component";
import { environment } from "environments/environment";
import { FileItem, FileLikeObject, FileUploader, FileUploaderOptions, FilterFunction } from "ng2-file-upload";
import { InfoValidacionDialog } from "../info-validacion-dialog/info-validacion-dialog.component";
import { TourGuideService } from "app/shared/services/tour-guide.service";
import { TranslateService } from '@ngx-translate/core';
import { LocalStoreService } from 'app/shared/services/local-store.service';
import { validacion } from "app/shared/language/traducciones.properties";

const fileTypeSupporteds: string[] = ["application/pdf"];
const defaultMaxSize : number = 10 * 1024 * 1024;
const defaultMaxTotalSize : number = 100 * 1024 * 1024;

@Component({
    templateUrl: './validacion-pdf.component.html',
    styleUrls: ['./validacion-pdf.component.css']
})
export class ValidacionPdf implements OnInit {
    uploader: FileUploader
    maxSize: number

    displayedColumns: any[] = ['nro', 'nombre', 'peso', 'estado', 'accion']
    
    dataSource: MatTableDataSource<any> = new MatTableDataSource<any>([]);
    
    languages=language;
    traduccion = validacion;

    constructor(
        private toastService: ToastService,
        private loaderService: AppLoaderService,
        private matDialog: MatDialog,
        private validarDocumentoService: ValidarDocumentoService,
        private TourGuideService:TourGuideService,
        public translate: TranslateService,
        public localStorage: LocalStoreService,
        ) { }

    ngOnInit() {
        this.maxSize = defaultMaxSize;
        this.validarDocumentoService.obtenerParametros().subscribe(
            response => {
                if(response.estado) this.maxSize = response.maxSize
            }
        )
        this.crearFileUploader();
    }


    private crearFileUploader() {
        let validacionPdfController = this;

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

                return supported
            }
        }

        let filterNotRepeat: FilterFunction = {
            name: "fileNotRepeat",
            fn: function (file: FileLikeObject) {
                let repeted: boolean = false;

                for (let documento of validacionPdfController.dataSource.data) {
                    if (file.name == documento.nombre_documento) {
                        repeted = true;
                        break;
                    }
                }

                return !repeted;
            }
        }

        let filterMaxSize: FilterFunction = {
            name: "filterMaxSize",
            fn: function (file: FileLikeObject) {
                return file.size <= validacionPdfController.maxSize;
            }
        }

        this.uploader = new FileUploader({
            url: environment.api.url + "file",
            autoUpload: true,
            filters: [
                filterTypeSupported,
                filterNotRepeat,
                filterMaxSize
            ]
        });

        this.uploader.onBeforeUploadItem = (file: FileItem) => {
            let documento = {
                nombre_documento: file._file.name,
                size: file._file.size,
                isSuccess: file.isSuccess,
                isCancel: file.isCancel,
                isError: file.isError,
                nom_tipo_documento: file._file.type,
                documentos: null, // Base64Binary
                progress: file.progress,
                // Obtener bytes
            }

            this.dataSource.data.push(documento);
            this.dataSource.data = this.dataSource.data;

            let fileReader = new FileReader();
            fileReader.readAsDataURL(file._file);

            fileReader.onloadend = () => {
                const base64String: string = (fileReader.result as string).match(
                    /.+;base64,(.+)/
                )[1];

                documento.documentos = base64String;
            }
        }

        this.uploader.onProgressItem = (file: FileItem, progress: any) => {
            let documento = this.dataSource.data.find((documento) => {
                return documento.nombre_documento == file._file.name;
            })

            documento.isSuccess = file.isSuccess;
            documento.isCancel = file.isCancel;
            documento.isError = file.isError;
            documento.progress = progress;
        }

        this.uploader.onSuccessItem = (file: FileItem) => {
            let documento = this.dataSource.data.find((documento) => {
                return documento.nombre_documento == file._file.name;
            })

            documento.isSuccess = file.isSuccess;
            documento.isCancel = file.isCancel;
            documento.isError = file.isError;
            documento.progress = file.progress;
        }

        this.uploader.onErrorItem = (file, response, status, header) => {
            console.error("Error: ", file, response, status, header);
            this.toastService.showError("Error al subir archivo", "Error");

            let documento = this.dataSource.data.find((documento) => {
                return documento.nombre_documento == file._file.name;
            })

            this.quitarDocumento(documento);
        }

        this.uploader.onWhenAddingFileFailed = (file: FileLikeObject, filter: FilterFunction) => {
            switch (filter.name) {
                case "fileNotRepeat":
                    this.toastService.showWarning("No puede subir dos archivos con el mismo nombre: " + file.name, "Advertencia")
                    break;
                case "fileTypeSupportedFilter":
                    this.toastService.showWarning("El archivo " + file.name + " es de un tipo no soportado.", "Advertencia")
                    break;
                case "filterMaxSize":
                    this.toastService.showWarning("El tamaño en total debe ser menor o igual a " + (this.maxSize / 1024 / 1024) + " MB", "Advertencia");
                    break;
                default:
                    this.toastService.showWarning("Archivo restringido", "Advertencia");
            }

        }
    }

    quitarDocumento(documento) {
        var i = this.dataSource.data.indexOf(documento);
        if (i !== -1) {
            this.dataSource.data.splice(i, 1)
            this.dataSource.data = [...this.dataSource.data];
        }
    }

    validarDocumento(documento) {
        this.loaderService.open('Validando documento...');
        let body = {
            nombreDocumento: documento.nombre_documento,
            documento: documento.documentos
        }
        this.validarDocumentoService.validar(body).subscribe(
            response => {
                this.loaderService.close();
                if(response.estado) {
                    if(response.info.estado > 0) {
                        this.matDialog.open(InfoValidacionDialog, {
                            data: {
                                info: response.info,
                            }
                        })
                    } else {
                        this.matDialog.open(ConfirmPopupComponent, {
                            data: {
                                title: 'Validación de documento',
                                mensaje: response.info.mensaje,
                                confirmLabel: 'Cerrar',
                                cancelDisabled: true
                            }
                        })
                    }
                } else {
                    this.toastService.showError(response.mensaje, 'Error');
                }
            }, err => {
                this.loaderService.close();
                console.error('Error: ' + err);
                this.toastService.showError('Error de conexión. Intentelo más tarde', 'Error');                
            }
        )
    }

    startTour() {
        this.guia();
        this.TourGuideService.startTour();
    }

    guia() {
        const idioma = this.localStorage.getItem('idioma');
        this.TourGuideService.buttonTranslate(idioma);

        if (this.dataSource.data.length > 0) {
            this.TourGuideService.añadirPasos(`${this.traduccion[idioma].validar}`, `${this.traduccion[idioma].desValidar}`, '#validar', 'left', 1);

            this.TourGuideService.añadirPasos(`${this.traduccion[idioma].eliminar}`, `${this.traduccion[idioma].desEliminar}`, '#eliminar', 'left', 3);
        } else {
            this.TourGuideService.añadirPasos(`${this.traduccion[idioma].file}`, `${this.traduccion[idioma].desFile}`, '#file', 'center', 7);
        }
    }

    
}