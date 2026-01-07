import { Component, OnInit, Inject, ViewChild, ElementRef } from "@angular/core";
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { Validators, FormGroup, FormControl } from "@angular/forms";
import { CertificadoService } from "app/services/softnet/certificado.service";
import { NotificacionService } from "app/services/softnet/notificacion.service";
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";
import { ToastService } from "app/shared/services/toast-service";
import { PortalFirmaService } from "app/services/softnet/portal-firma.service";
import { DomSanitizer } from "@angular/platform-browser";
import { FirmaClientePopup } from "../firma-cliente/firma-cliente.component";
import { LocalStoreService } from "app/shared/services/local-store.service";
import {language} from "app/shared/language/language.properties"
import { TranslateService } from '@ngx-translate/core';
import { FirmaClienteSinLoginComponent } from "app/views/publico/firma-cliente-sin-login-popup/firma-cliente-sin-login-popup.component";
import { UsuarioEmpresaService } from "app/services/softnet/usuario-empresa.service";

@Component({
  selector: "app-firmar-hsm-popup",
  templateUrl: "./firmar-hsm-popup.component.html",
  styleUrls: ["./firmar-hsm-popup.component.css"],
})
export class FirmarHsmPopupComponent implements OnInit {
  firmaFormGroup: FormGroup;

  certificadoUsuario = "";

  empresa: any = {}
  textoCertificado = ""
  certificado: any = {}
  languages = language
  isApprover: boolean;
  isProcess: boolean;
  isPosProcess: boolean;
  areaUsuario?: string;
  areaPendienteAplicar = false;

  requeridLabel: string = "PIN requerido";
  tipoAutenticacion: number = 0;

  configuracion: any;

  origenCertificado: number;

  // Variables aprobacion
  cargandoTipoAprobacion: boolean;
  tipoAprobacion: any;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<FirmarHsmPopupComponent>,
    private dialog: MatDialog,
    private certificadoService: CertificadoService,
    private notificacionService: NotificacionService,
    private portalFirmaService: PortalFirmaService,
    private loader: AppLoaderService,
    private toastService: ToastService,
    private sanitizer: DomSanitizer,
    public localStorage: LocalStoreService,
    public translate: TranslateService,
    private usuarioEmpresaService: UsuarioEmpresaService
  ) { 
    let idioma: string = localStorage.getItem('idioma');
    this.translate.use(idioma);
  }

  ngOnInit(): void {
    this.isApprover = this.data.isApprover;
    if (!this.isApprover) {
      this.isProcess = true;
      this.firmaFormGroup = new FormGroup({
        aceptarLectura: new FormControl(false, Validators.requiredTrue),
        motivo: new FormControl(""),
      });
      this.cargarDatosNecesarios();
    } else {
      this.isProcess = true;

      // Obteniendo tipo de aprobacion
      this.cargandoTipoAprobacion = true;

      this.certificadoService.obtenerTipoAprobacion(true).subscribe(
        response => {
          this.cargandoTipoAprobacion = false;
          if(response.estado) {
            this.tipoAprobacion = response.valor;
            this.isProcess = this.tipoAprobacion == 1;
          }
        }, err => {
          this.cargandoTipoAprobacion = false;
          console.error(err);
        }
      )
      
      //this.certificadoService

      this.firmaFormGroup = new FormGroup({
        pin: new FormControl(""),
        motivo: new FormControl(""),
        aceptarLectura: new FormControl(false, Validators.requiredTrue),
      });

      this.cargarDatosNecesarios();
    }

    if (this.data.configuracion) this.configuracion = this.data.configuracion;

    this.inicializar();
  }

  cargarDatosNecesarios() {
    this.usuarioEmpresaService.getDatosUsuario().subscribe({
      next: (usuario) => {
        // el backend puede devolver null si hubo error
        if (usuario?.area) {
          this.areaUsuario = usuario.area;
          this.aplicarAreaAlFormulario();
        }
      },
      error: (err) => {
        console.error('No se pudo cargar el área del usuario', err);
      }
    });
  }

  private aplicarAreaAlFormulario() {
    const ctrl = this.firmaFormGroup?.get('motivo');
    if (!ctrl) {
      this.areaPendienteAplicar = true;
      return;
    }

    if (this.areaUsuario && (ctrl.value === null || ctrl.value === '')) {
      ctrl.setValue(this.areaUsuario);
      this.areaPendienteAplicar = false;
    }
  }

  ngAfterViewInit() {
    if (this.areaPendienteAplicar) {
      this.aplicarAreaAlFormulario();
    }
  }

  enviarPin() {
    if(!this.isProcess && this.data.firmaMasivaAsincrona) {
      this.firmaMasivaAsincrona();
      return;
    }
    if (!this.isApprover) {
      if (this.isProcess) {
        this.firmaFormGroup = new FormGroup({
          pin: new FormControl("", Validators.required),
          motivo: new FormControl(""),
          aceptarLectura: new FormControl(false, Validators.requiredTrue),
        });
        this.cargarDatosNecesarios();
        this.loader.open();
        this.oauthCertificadoServidor()
      } else {
        // Firmar aquí
        if (this.data.portalFirma) {
          this.firmarPortalFirma();
        } else {
          this.firmarNotificacion();
        }
      }
    } else {
      // Aprobar aquí
      this.aprobar();
    }
  }

  oauthCertificadoServidor() {
    this.notificacionService
      .oauthCertificadoServidor(this.empresa)
      .subscribe(
        response => {
          this.loader.close();
          if (response.estado) {
            this.isProcess = false;
            this.textoCertificado = response.mensaje;
            this.requeridLabel = response.requeridoLabel;
            this.tipoAutenticacion = response.tipoAutenticacion;
          } else {
            this.dialogRef.close(false);
          }
        },
        err => {
          this.loader.close();
          console.error("Error: ", err);
          this.dialogRef.close(false);
        }
      );
  }

  private firmarPortalFirma() {
    this.loader.open();

    /*
    let param: any = {};
    param.pin = this.firmaFormGroup.value.pin;
    param.codigoUsuario = this.data.codigoUsuario;
    param.codigoEmpresa = this.data.codigoEmpresa;
    param.listaDocumentos = this.data.listaDocumentos;
    */
    this.configuracion.pin = this.firmaFormGroup.value.pin;
    if(this.firmaFormGroup.value.motivo) {
      this.configuracion.flagPersonalizado = true
      this.configuracion.razon = this.firmaFormGroup.value.motivo
    }
    this.configuracion.codUsuario = this.data.condigoUsuario;
    this.configuracion.codEmpresa = this.data.empresa.codigoEmpresa;
    this.configuracion.tipoAutenticacion = this.tipoAutenticacion;
    this.configuracion.listaDocumentos = this.data.listaDocumentos;
    this.configuracion.numeroPagina = this.data.configuracion.numeroPagina
    this.configuracion.coordenadas = this.data.configuracion.coordenadas
    this.configuracion.posicionFirma = this.data.configuracion.posicionFirma

    this.portalFirmaService.registrarPF(this.configuracion).subscribe(
      response => {
        this.loader.close();

        if (response.estado) {
          this.toastService.showSuccess(response.mensaje, "Éxito");
          this.dialogRef.close(true);
        } else this.toastService.showError(response.mensaje, "Error");
      },
      err => {
        this.loader.close();
        this.toastService.showError("Error de conexión", "Error");
        console.log('Error: ', err);
      }
    );
  }

  private firmarNotificacion() {
    this.loader.open();

    let param: any = {};
    param.pin = this.firmaFormGroup.value.pin;
    param.motivo = this.firmaFormGroup.value.motivo || null;
    param.codigoEmpresa = this.data.codigoEmpresa;
    param.tipoAutenticacion = this.tipoAutenticacion;
    param.listaNotificacion = this.data.notificaciones;
    param.isApprover = this.isApprover;

    if (this.data.visor) {
      if(this.firmaFormGroup.value.motivo) {
        this.data.configuracion.flagPersonalizado = true
        this.data.configuracion.razon = this.firmaFormGroup.value.motivo
      }

      this.notificacionService.firmaTokenVisor(
        this.data.codigoNotificacion,
        this.data.codigoDocumento, param.pin, this.tipoAutenticacion, this.data.configuracion).subscribe(
          response => {
            if (response.estado) {
              this.toastService.showSuccess(response.mensaje, 'Éxito');
              this.dialogRef.close(true);
            } else {
              this.toastService.showError('No se pudo firmar por visor', 'Error')
              this.dialogRef.close(false);
            }

            this.loader.close();
          }, err => {
            this.toastService.showError('Error de conexion', 'Error')
            console.error('Error al firmar notificacion por visor: ', err);
            this.dialogRef.close(false);
            this.loader.close();
          }
        )
    } else {
      this.notificacionService.firmaToken(param).subscribe(
        response => {
          this.loader.close();

          if (response.estado != null) {
            if (response.estado) {
              this.toastService.showSuccess(response.mensaje, "Éxito");
              this.dialogRef.close(true);
            } else
              this.toastService.showError(response.mensaje, "Error");
          } else
            this.toastService.showError("Error de conexión", "Error");
        },
        err => {
          this.loader.close();
          console.error('Error al firmar: ', err);
        }
      );
    }
  }

  private aprobar() {
    this.loader.open();

    let param;

    if (this.data.visor) {
      param = {
        notificaciones: [{codigoNotificacion: this.data.codigoNotificacion}],
        codEmpresaFirma: this.data.empresa.codigoEmpresa,
        coordenadas: this.data.configuracion.coordenadas,
        pagina: this.data.configuracion.numeroPagina
      }
    } else param = this.data.param
    
    param.motivo = this.firmaFormGroup.value.motivo
    param.tipoAprobacion = this.tipoAprobacion

    if(this.tipoAprobacion == 1) 
      param.otpCode = this.firmaFormGroup.value.pin;

    this.notificacionService.aprobar(param).subscribe(
      response => {
        if (response.estado)
          this.toastService.showSuccess(response.mensaje, 'Éxito');
        else
          this.toastService.showError(response.mensaje, 'Error');

        this.loader.close();
        this.dialogRef.close(response.estado);
      },
      err => {
        this.toastService.showError('Error de conexión. Intentelo más tarde.', 'Error');
        console.log('Error: ', err);
        this.loader.close();
      }
    )

  }

  private inicializar() {
    this.empresa = this.data.empresa;
    if (!this.isApprover) this.listar();
  }

  close() {
    this.dialogRef.close();
  }

  cargandoInformacionCertificado: boolean;

    listar() {
    this.cargandoInformacionCertificado = true;

    this.certificadoService.listar(true).subscribe(
      response => {
        this.origenCertificado = response.origenEstado;

        if(this.data.firmaMasivaAsincrona && this.origenCertificado != 1) {
          if(this.origenCertificado == -1)
            this.toastService.showWarning('Es necesario configurar certificado para firma masiva.');
          if(this.origenCertificado == 0)
            this.toastService.showWarning('No puede firmar de manera masiva con un certificado cliente.');
          
          this.dialogRef.close(false);
          return;
        }

        if (this.origenCertificado == 0 && !this.isApprover) {
          this.certificadoUsuario = "-";

          if (this.data.portalFirma) {
            this.firmarClientePortalFirma();
          } else {
            this.firmarClienteNotificacion();
          }
        } else {
          this.certificado = response.usuarioEmpresa.filter(cer => {
            return cer.codigoEmpresa == this.data.empresa.codigoEmpresa
          });

          this.certificadoUsuario = this.certificado[0].certificadoUsuario
        }

        this.cargandoInformacionCertificado = false;
      },
      err => {
        console.error('Error al obtener información de certificado: ' + err);
        this.toastService.showError('Error de conexión', 'Error');
        this.dialogRef.close();
      }
    );
  }

  urlSignnet: any;
  microServicios: any = {};

  @ViewChild('postform')
  postForm: ElementRef;

  submit() {
    this.postForm.nativeElement.submit();
  }

  private firmarClientePortalFirma() {

    let requestBody: any = {
      codEmpresa: this.data.empresa.codigoEmpresa,
      documentos: this.data.listaDocumentos,
      numeroPagina: this.data.configuracion.numeroPagina,
      coordenadas: this.data.configuracion.coordenadas,
      posicionFirma: this.data.configuracion.posicionFirma,
      configuracionFirma: this.data.configuracion,
    }

    this.portalFirmaService.firmarCliente(requestBody).subscribe(
      response => {
        if (response.estado) {
          this.microServicios = response.microServicios;
          this.urlSignnet = this.sanitizer.bypassSecurityTrustUrl(response.microServicios.urlFirmaServicio);
          let titulo = response.titulo;
          let temporal = response.temporal;

          let dialogRef: MatDialogRef<FirmaClientePopup> = this.dialog.open(FirmaClientePopup, {
            disableClose: true,
            height: '330px',
            width: '600px',
            data: {
              urlSignnet: this.urlSignnet,
              microServicios: this.microServicios,
              firmInfo: requestBody,
              portalFirma: true,
              titulo: titulo,
              temporal: temporal,
            }
          })

          dialogRef.afterClosed().subscribe(
            response => {
              this.dialogRef.close(response);
            }
          )

        } else {
          this.toastService.showError(response.mensaje, 'Error');
          this.dialogRef.close(false);
        }
      },
      err => {
        console.error('Error al firmar por cliente: ', err);
        this.toastService.showError('Error de conexión', 'Error');
      }
    );

  }

  private firmarClienteNotificacion() {
    let requestBody: any = {
      codigoEmpresa: this.data.empresa.codigoEmpresa,
      listaNotificacion: this.data.visor ? [{ codigoNotificacion: this.data.codigoNotificacion }] : this.data.notificaciones,
      pagina: this.data.visor ? this.data.configuracion.numeroPagina : null,
      coordenadas: this.data.visor ? this.data.configuracion.coordenadas : null,
    }

    this.notificacionService.firmaCliente(requestBody).subscribe(
      response => {
        if (response.estado) {
          let codFirma = response.codigoFirma;
          let urlSignnet = this.sanitizer.bypassSecurityTrustUrl(response.urlSignnet);
          let tempPath = response.temporalPath;

          requestBody.pathTemporal = tempPath;

          let dialogRef: MatDialogRef<FirmaClienteSinLoginComponent> = this.dialog.open(FirmaClienteSinLoginComponent, {
            disableClose: true,
            height: '330px',
            width: '600px',
            data: {
              codFirma: codFirma,
              urlSignnet: urlSignnet,
            }
          })

          dialogRef.afterClosed().subscribe(
            firmado => {
              this.notificacionService.postFirma(requestBody, firmado ? 0 : 1).subscribe(
                postFirmaResult => {
                    this.dialogRef.close(postFirmaResult.estado);
                }, err => {
                    this.toastService.showError('Error de conexión', 'Error');
                    this.dialogRef.close(false);
                }
              )
            }
          )

        } else {
          this.toastService.showError(response.mensaje, 'Error');
          this.dialogRef.close(false);
        }
      },
      err => {
        this.toastService.showError('Error de conexión. Intentelo más tarde', 'Error');
        this.dialogRef.close(false);
      }
    )
  }

  firmaMasivaAsincrona() {
  this.loader.open();

  const body = {
    codEmpresa: this.data.empresa.codigoEmpresa,
    pin: this.firmaFormGroup.value.pin,
    motivo: this.firmaFormGroup.value.motivo || null,
    notificaciones: this.data.notificaciones
  };

  this.notificacionService.firmaMasivaAsincrona(body).subscribe(
    r => {
      this.loader.close();

      if (r.estado) {
        if (r.cantNotificaciones > 0) {
          this.toastService.showSuccess(r.mensaje);
          this.dialogRef.close(true);
        } else {
          this.toastService.showWarning(r.mensaje);
        }
      } else {
        this.toastService.showError(r.mensaje);
      }
    },
    e => {
      this.loader.close();
      this.toastService.showError('Error de conexión');
      this.dialogRef.close(false);
    }
  );
}

}
