import { Component, Inject, OnInit } from "@angular/core";
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { FirmaLoggedService } from "app/services/softnet/firma-logged.service";
import { LoggerService } from "app/services/softnet/logger.service";
import { UsuarioEmpresaService } from "app/services/softnet/usuario-empresa.service";
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";
import { ToastService } from "app/shared/services/toast-service";
import { FirmaClienteSinLoginComponent } from "app/views/publico/firma-cliente-sin-login-popup/firma-cliente-sin-login-popup.component";
import { environment } from "environments/environment";

@Component({
    templateUrl: './firma-loged-popup.component.html',
    styleUrls: ['firma-loged-popup.component.css']
})
export class FirmaLogedPopup implements OnInit {

    cargandoInformacionCertificado: boolean = false;
    step: number = 0;

    nombreCertificado: string
    origenCertificado: number
    documentosLeidos: boolean
    
    pin: string
    motivo: string

    aprobador: boolean

    constructor(
        private firmaLoggedService: FirmaLoggedService,
        private toastService: ToastService,
        private loaderService: AppLoaderService,
        public matDialogRef: MatDialogRef<FirmaLogedPopup>,
        private log: LoggerService,
        private matDialog: MatDialog,
        private usuarioEmpresaService: UsuarioEmpresaService,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ) {}

    ngOnInit() {
        this.cargarDatosNecesarios();
        this.aprobador = this.data.isApprover;
        if(this.aprobador) {
            this.step = 1;
        } else {
            this.cargarInformacionCertificado(this.data?.cn);
        }
    }

    cargarDatosNecesarios() {
        this.usuarioEmpresaService.getDatosUsuario().subscribe({
            next: (usuario) => {
                // el backend puede devolver null si hubo error
                if (usuario?.area) {
                    this.motivo = usuario.area;
                }
            },
            error: (err) => {
                console.error('No se pudo cargar el área del usuario', err);
            }
        });
    }

    private cargarInformacionCertificado(cn) {
        this.cargandoInformacionCertificado = true;

        this.firmaLoggedService.obtenerCertificadoInfo(cn).subscribe(r => {
            if(r.estado) {
                this.origenCertificado = r.info?.origenEstado;
                if(r.info?.origenEstado == 1) {
                    let certificado = r.info?.usuarioEmpresa[0]
                    if(certificado) {
                        this.nombreCertificado = certificado?.certificadoUsuario
                        this.step = 1;
                    } else {
                        this.toastService.showError('No se pudo obtener certificado para la empresa')
                        this.matDialogRef.close(false);
                    }
                } else if(r.info?.origenEstado == 0) {
                    this.step = 2;
                }
            } else {
                this.matDialogRef.close(false)
                this.toastService.showError(r.mensaje)
            }
            this.cargandoInformacionCertificado = false;
        }, err => {
            this.cargandoInformacionCertificado = false;
            this.matDialogRef.close(false)
            this.toastService.showError('Error de conexión')
        })
    }

    firmar() {
        if (this.step == 1) {
            this.step++;
        } else if (this.step == 2) {
            this.loaderService.open();
            let body = {
                codNotificacion: this.data.cn,
                pin: this.pin,
                motivo: this.motivo,
            }
            if (this.aprobador) {
                this.aprobarDocumentosConLogin(body);
            } else {
                if (this.origenCertificado == 1) {
                    this.firmarDocumentosConLogin(body);
                } else if (this.origenCertificado == 0) {
                    // Firma certificado cliente - llamar servicio signnet para obtener código de firma
    
                    this.firmaLoggedService.preFirmaCliente(body).subscribe(preFirmaResponse => {
                        if(preFirmaResponse.estado) {
                            // Llamar a servicio signnet para firmar con codigo de firma
                            this.firmaLoggedService.obtenerParametros().subscribe(parametroResponse => {
                                if(parametroResponse.estado) {
                                    let urlSignnet = parametroResponse.urlSignnetFirmaCliente;
                                    
                                    let dialogRef = this.matDialog.open(FirmaClienteSinLoginComponent, {
                                        disableClose: true,
                                        height: '330px',
                                        width: '600px',
                                        data: {
                                            codFirma: preFirmaResponse.codigoFirma,
                                            urlSignnet: urlSignnet,
                                        },
                                    })
            
                                    dialogRef.afterClosed().subscribe(
                                        firmado => {
                                            // Llamar a servico backend para guardar resultado de la firma
                                            if(firmado) {
                                                let postFirma={
                                                    temporal : preFirmaResponse.temporalPath,
                                                    codNotificacion: this.data.cn,
                                                    estado: firmado ? 0 : 1 // Parametros del signnet
                                                }
                                                
                                                this.firmaLoggedService.postFirmaCliente(postFirma).subscribe(postFirmaResponse => {
                                                    if(postFirmaResponse.estado) {
                                                        this.toastService.showSuccess(postFirmaResponse.mensaje)
                                                        this.matDialogRef.close(true);
                                                    } else {
                                                        this.toastService.showError(postFirmaResponse.mensaje)
                                                        this.matDialogRef.close(false);
                                                    }
    
                                                    this.loaderService.close();
                                                }, err => {
                                                    this.toastService.showError("Error de conexión")
                                                    this.matDialogRef.close(false);
                                                    this.loaderService.close();
                                                })
                                            } else {
                                                this.loaderService.close();
                                            }
                                        }
                                    )
                                } else {
                                    this.toastService.showError(parametroResponse.mensaje);
                                    this.loaderService.close();
                                }
                            })
                        } else {
                            this.toastService.showError(preFirmaResponse.mensaje);
                            this.loaderService.close();
                        }
                    }, err => {
                        this.loaderService.close();
                    })
                }
            }
        }
    }

    aprobarDocumentosConLogin(body) {
        this.firmaLoggedService.aprobarDocumentosLogin(body).subscribe(r => {
            if (r.estado) {
                this.toastService.showSuccess(r.mensaje)
                this.matDialogRef.close(true);
            } else {
                this.toastService.showError(r.mensaje)
            }
            this.loaderService.close();
        }, err => {
            this.toastService.showError('Error de conexión')
            this.loaderService.close();
        })
    }
    
    firmarDocumentosConLogin(body) {
        this.firmaLoggedService.firmarDocumentosLoggin(body).subscribe(r => {
            if (r.estado) {
                this.toastService.showSuccess(r.mensaje)
                this.matDialogRef.close(true);
            } else {
                this.toastService.showError(r.mensaje)
            }
            this.loaderService.close();
        }, err => {
            this.toastService.showError('Error de conexión')
            this.loaderService.close();
        })
    }

}