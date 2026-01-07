import { Component, Inject, OnInit } from "@angular/core";
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { CertificadoService } from "app/services/softnet/certificado.service";
import { NotificacionService } from "app/services/softnet/notificacion.service";
import { PortalFirmaService } from "app/services/softnet/portal-firma.service";
import { UsuarioEmpresaService } from "app/services/softnet/usuario-empresa.service";
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";
import { ToastService } from "app/shared/services/toast-service";
import { FirmaClienteSinLoginComponent } from "app/views/publico/firma-cliente-sin-login-popup/firma-cliente-sin-login-popup.component";

@Component({
    selector: 'firmar-multiple-documento-popup',
    templateUrl: './firmar-multiple-documento-popup.component.html',
    styleUrls: [
        './firmar-multiple-documento-popup.component.scss',
    ]
})
export class FirmarMultipleDocumentoPopupComponent implements OnInit {
    cargandoInformacionCertificado: boolean = false;
    step: number = 0;

    nombreCertificado: string
    origenCertificado: number
    documentosLeidos: boolean
    
    pin: string
    motivo: string

    aprobador: boolean

    constructor(
        private certificadoService: CertificadoService,
        private notificacionService: NotificacionService,
        private portalFirmaService: PortalFirmaService,
        private toastService: ToastService,
        private loaderService: AppLoaderService,
        private usuarioEmpresaService: UsuarioEmpresaService,
        private matDialog: MatDialog,
        public matDialogRef: MatDialogRef<FirmarMultipleDocumentoPopupComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ) {}

    ngOnInit() {
        this.cargarDatosNecesarios();
        this.aprobador = this.data.aprobador;
        if(this.aprobador) {
            this.step = 1;
        } else {
            this.obtenerInfoCertificado();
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

    private obtenerInfoCertificado() {
        this.cargandoInformacionCertificado = true;
        
        this.certificadoService.listar(true).subscribe(
            response => {
              this.origenCertificado = response.origenEstado;
      
              if (this.origenCertificado == 0 && !this.aprobador) {
                this.nombreCertificado = "-";
      
                this.step = 2;
              } else if(this.origenCertificado == 1) {
                let certificado = response.usuarioEmpresa.filter(cer => {
                  return cer.codigoEmpresa == this.data.empresa.codigoEmpresa
                })[0];

                if(certificado) {
                    this.nombreCertificado = certificado?.certificadoUsuario
                    if(!this.nombreCertificado) this.origenCertificado = -1;
                    this.step = 1;
                } else {
                    this.toastService.showError('No se pudo obtener certificado para la empresa')
                    this.matDialogRef.close(false);
                }
              }
      
              this.cargandoInformacionCertificado = false;
            },
            err => {
              console.error('Error al obtener información de certificado: ' + err);
              this.toastService.showError('Error de conexión', 'Error');
              this.matDialogRef.close(false);
            }
        );
    }

    firmar() {
        if (this.step == 1) {
            this.step++;
        } else if (this.step == 2) {
            if(this.aprobador) {
                // Aprobar
                this.loaderService.open();

                let body:any={
                    codNotificacion: this.data.notificacion.codigoNotificacion,
                    codEmpresa: this.data.empresa.codigoEmpresa,
                    motivo: this.motivo,
                    documentos: this.data?.documentos,
                }
                if(this.data.firmarPlantilla){ //aprobarPlantilla
                    body.configuraciones=this.data.configuraciones
                    this.notificacionService.aprobacionMultipleDocumentosTemplate(body).subscribe(firmaResponse => {
                        this.handlerFirma(firmaResponse);
                    }, err => {
                        this.handlerError(err)
                    })
                }else{
                    this.notificacionService.aprobacionMultipleDocumentos(body).subscribe(aprobacionResponse => {
                        this.handlerAprobacion(aprobacionResponse);
                    }, err => {
                        this.handlerError(err)
                    })
                }
            } else {
                // Firma
                if(this.origenCertificado == 1) {
                    this.loaderService.open();
    
                    let body:any={
                        codNotificacion: this.data.notificacion?.codigoNotificacion,
                        codEmpresa: this.data.empresa.codigoEmpresa,
                        pin: this.pin,
                        motivo: this.motivo,
                        documentos: this.data?.documentos,
                    }
                    
                    if (this.data.portalFirma) {
                        this.portalFirmaService.registrarPFMultiplePos(body).subscribe(
                            responsePF => {
                                this.handlerFirma(responsePF);
                            }, err => {
                                this.handlerError(err)
                            })
                    } else {
                        if(this.data.firmarPlantilla){
                            body.configuraciones=this.data.configuraciones
                            this.notificacionService.firmarYRellenarTemplate(body).subscribe(firmaResponse => {
                                this.handlerFirma(firmaResponse);
                            }, err => {
                                this.handlerError(err)
                            })
                        }else{
                            //Firma Multiple pos
                            this.notificacionService.firmaMultipleDocumentos(body).subscribe(firmaResponse => {
                                this.handlerFirma(firmaResponse);
                            }, err => {
                                this.handlerError(err)
                            })
                        }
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
                    let preFirmaBody:any= {
                        codNotificacion: this.data.notificacion?.codigoNotificacion,
                        codEmpresa: this.data.empresa.codigoEmpresa,
                        motivo: this.motivo,
                        documentos: documents,
                    }
                    
                    if (this.data.portalFirma) {//firmaClientePortalFirma
                        this.portalFirmaService.preFirmaClienteMultiple(preFirmaBody).subscribe(
                            preFirmaResponse => {
                                if(preFirmaResponse.estado) {
                                    // Llamar a servicio signnet para firmar con codigo de firma
                                    let dialogRef = this.matDialog.open(FirmaClienteSinLoginComponent, {
                                        disableClose: true,
                                        height: '330px',
                                        width: '600px',
                                        data: {
                                            codFirma: preFirmaResponse.codFirma,
                                            urlSignnet: preFirmaResponse.urlSignnet,
                                        },
                                    })
            
                                    dialogRef.afterClosed().subscribe(
                                        firmado => {
                                            // Llamar a servico backend para guardar resultado de la firma
                                            if(firmado) {
                                                let body = {
                                                    codNotificacion: this.data.notificacion?.codigoNotificacion,
                                                    codEmpresa: this.data.empresa.codigoEmpresa,
                                                    temporal: preFirmaResponse.temporalPath,
                                                    estado: firmado ? 0 : 1, // Parametros del signnet
                                                    cantFirmas: preFirmaResponse.cantFirmas,
                                                }
                
                                                this.portalFirmaService.postFirmaClienteMultiple(body).subscribe(postFirmaResponse => {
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
                                    this.toastService.showError(preFirmaResponse.mensaje);
                                    this.loaderService.close();
                                }
                            }, err => {
                                this.toastService.showError('Error conexion')
                                this.loaderService.close();
                            })


                    } else {
                        if(this.data.firmarPlantilla){ //firmaClientePlantilla
                            preFirmaBody.configuraciones=this.data.configuraciones
                            this.notificacionService.preFirmaClienteMultiplePlantilla(preFirmaBody).subscribe(preFirmaResponse => {
                                if(preFirmaResponse.estado) {
                                    // Llamar a servicio signnet para firmar con codigo de firma
                                    let dialogRef = this.matDialog.open(FirmaClienteSinLoginComponent, {
                                        disableClose: true,
                                        height: '330px',
                                        width: '600px',
                                        data: {
                                            codFirma: preFirmaResponse.codFirma,
                                            urlSignnet: preFirmaResponse.urlSignnet,
                                        },
                                    })
            
                                    dialogRef.afterClosed().subscribe(
                                        firmado => {
                                            // Llamar a servico backend para guardar resultado de la firma
                                            if(firmado) {
                                                let body = {
                                                    codNotificacion: this.data.notificacion.codigoNotificacion,
                                                    codEmpresa: this.data.empresa.codigoEmpresa,
                                                    temporal: preFirmaResponse.temporalPath,
                                                    estado: firmado ? 0 : 1, // Parametros del signnet
                                                    cantFirmas: preFirmaResponse.cantFirmas,
                                                }
                
                                                this.notificacionService.postFirmaClienteMultiplePlantilla(body).subscribe(postFirmaResponse => {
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
                                    this.toastService.showError(preFirmaResponse.mensaje);
                                    this.loaderService.close();
                                }
                            }, err => {
                                this.toastService.showError('Error conexion')
                                this.loaderService.close();
                            })
                        }else{ //firmaClienteSimple
                            this.notificacionService.preFirmaClienteMultiple(preFirmaBody).subscribe(preFirmaResponse => {
                                if(preFirmaResponse.estado) {
                                    // Llamar a servicio signnet para firmar con codigo de firma
                                    let dialogRef = this.matDialog.open(FirmaClienteSinLoginComponent, {
                                        disableClose: true,
                                        height: '330px',
                                        width: '600px',
                                        data: {
                                            codFirma: preFirmaResponse.codFirma,
                                            urlSignnet: preFirmaResponse.urlSignnet,
                                        },
                                    })
            
                                    dialogRef.afterClosed().subscribe(
                                        firmado => {
                                            // Llamar a servico backend para guardar resultado de la firma
                                            if(firmado) {
                                                let body = {
                                                    codNotificacion: this.data.notificacion.codigoNotificacion,
                                                    codEmpresa: this.data.empresa.codigoEmpresa,
                                                    temporal: preFirmaResponse.temporalPath,
                                                    estado: firmado ? 0 : 1, // Parametros del signnet
                                                    cantFirmas: preFirmaResponse.cantFirmas,
                                                }
                
                                                this.notificacionService.postFirmaClienteMultiple(body).subscribe(postFirmaResponse => {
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
                                    this.toastService.showError(preFirmaResponse.mensaje);
                                    this.loaderService.close();
                                }
                            }, err => {
                                this.toastService.showError('Error conexion')
                                this.loaderService.close();
                            })
                        }
                    }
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