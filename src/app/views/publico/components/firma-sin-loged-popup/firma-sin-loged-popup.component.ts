import { Component, Inject, OnInit } from "@angular/core";
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { FirmaLoggedService } from "app/services/softnet/firma-logged.service";
import { FirmaUnloggedService } from "app/services/softnet/firma-unlogged.service";
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";
import { ToastService } from "app/shared/services/toast-service";
import { FirmaClienteSinLoginComponent } from "../../firma-cliente-sin-login-popup/firma-cliente-sin-login-popup.component";

@Component({
    templateUrl: './firma-sin-loged-popup.component.html',
    styleUrls: ['firma-sin-loged-popup.component.css']
})
export class FirmaSinLogedPopup implements OnInit {

    cargandoInformacionCertificado: boolean = false;
    step: number = 0;

    nombreCertificado: string
    origenCertificado: number
    documentosLeidos: boolean
    
    pin: string
    motivo: string

    aprobador: boolean
    mobile: boolean

    constructor(
        private firmaUnloggedService: FirmaUnloggedService,
        private toastService: ToastService,
        private loaderService: AppLoaderService,
        private matDialog: MatDialog,
        public matDialogRef: MatDialogRef<FirmaSinLogedPopup>,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ) {}

    ngOnInit() {
        this.mobile = window.innerWidth < 450 || (/Android|webOS|iPhone|iPad|iPod|BlackBerry|BB|PlayBook|IEMobile|Windows Phone|Kindle|Silk|Opera Mini/i.test(navigator.userAgent));

        this.aprobador = this.data.aprobador;
        if(this.aprobador) {
            this.step = 1;
        }else{
            this.obtenerInfoCertificadoUnlogged(this.data?.encriptado);
        }
    }


    obtenerInfoCertificadoUnlogged(encriptado){
        this.cargandoInformacionCertificado = true;
        this.firmaUnloggedService.obtenerCertificadoInfo(encriptado).subscribe(r => {
            if(r.estado) {
                this.origenCertificado = r.info?.origenEstado;   
                if(r.info?.origenEstado == 1) {
                    let certificado = r.info?.usuarioEmpresa[0]
                    if(certificado) {
                        this.nombreCertificado = certificado?.certificadoUsuario
                        if(!this.nombreCertificado) this.origenCertificado = -1;
                        this.step = 1;
                    } else {
                        this.toastService.showError('No se pudo obtener certificado para la empresa')
                        this.matDialogRef.close(false);
                    }
                } else if(r.info?.origenEstado == 0) {
                    if(!this.mobile) this.step = 2;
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
            if(this.aprobador) {
                this.loaderService.open();

                let body = {
                    encrypt: this.data.encriptado,
                    pin: this.pin,
                    motivo: this.motivo,
                    comentario: this.data?.comentario,
                    documentos: this.data?.documentos,
                }

                if (this.data.conConfiguracion) {
                    this.firmaUnloggedService.aprobarDocumentosSinLoginConConfiguracion(body).subscribe(r => {
                        this.handlerAprobacion(r);
                    }, err => {
                        this.handlerError(err)
                    })
                } else {
                    this.firmaUnloggedService.aprobarDocumentosSinLoginSinConfiguracion(body).subscribe(r => {
                        this.handlerAprobacion(r);
                    }, err => {
                        this.handlerError(err)
                    })
                }
            } else {
                if(this.origenCertificado == 1) {
                    this.loaderService.open();
    
                    let body = {
                        encrypt: this.data.encriptado,
                        pin: this.pin,
                        motivo: this.motivo,
                        comentario: this.data?.comentario,
                        documentos: this.data?.documentos,
                    }
    
                    // Firmante
                    if (this.data.conConfiguracion) {
                        this.firmaUnloggedService.firmarDocumentosSinLoginUrl(body).subscribe(r => {
                            this.handlerFirma(r)
                        }, err => {
                            this.handlerError(err)
                        })
                    } else {
                        this.firmaUnloggedService.firmarDocumentosSinLogin(body).subscribe(r => {
                            this.handlerFirma(r)
                        }, err => {
                            this.handlerError(err)
                        })
                    }
                } else if (this.origenCertificado == 0){
                    // Firma certificado cliente
                    this.loaderService.open();
    
                    let documents: any[] = undefined;
                    if(this.data?.documentos) {
                        documents = [...this.data.documentos]
                        documents.forEach((v) => { delete v.content })
                    }
    
                    // Llamar a servicio signnet para obtener código de firma
                    let preFirmaBody = {
                        encrypt: this.data.encriptado,
                        documentos: documents,
                        razon: this.motivo,
                    }
    
                    this.firmaUnloggedService.preFirmaCliente(preFirmaBody).subscribe(preFirmaResponse => {
                        if(preFirmaResponse.estado) {
                            // Llamar a servicio signnet para firmar con codigo de firma
                            this.firmaUnloggedService.obtenerParametros().subscribe(parametroResponse => {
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
                                                let body = {
                                                    encrypt: this.data.encriptado,
                                                    temporal: preFirmaResponse.temporalPath,
                                                    comentario: this.data?.comentario,
                                                    estado: firmado ? 0 : 1 // Parametros del signnet
                                                }
                
                                                this.firmaUnloggedService.postFirmaCliente(body).subscribe(postFirmaResponse => {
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

    handlerFirma(r) {
        if (r.estado) {
            this.toastService.showSuccess(r.mensaje)
            this.matDialogRef.close(true);
        } else {
            this.toastService.showError(r.mensaje)
        }
        this.loaderService.close();
    }

    handlerAprobacion(r) {
        if (r.estado) {
            this.toastService.showSuccess(r.mensaje)
            this.matDialogRef.close(true);
        } else {
            this.toastService.showError(r.mensaje)
        }
        this.loaderService.close();
    }

    handlerError(err) {
        this.toastService.showError('Error de conexión')
        this.loaderService.close();
    }
}