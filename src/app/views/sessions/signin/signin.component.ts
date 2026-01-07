import {
  Component,
  OnInit,
  ViewChild,
  OnDestroy,
  AfterViewInit,
  Renderer2,
} from "@angular/core";
import { Router } from "@angular/router";
import { MatButton } from "@angular/material/button";
import { MatProgressBar } from "@angular/material/progress-bar";
import { Validators, FormGroup, FormControl } from "@angular/forms";
import { Observable, Subject } from "rxjs";
import { JwtAuthService } from "../../../shared/services/auth/jwt-auth.service";
import { LoginService } from "app/services/softnet/login.service";
import { empresa } from "../../../shared/util/empresa"
import { LocalStoreService } from "app/shared/services/local-store.service";
import { MenuService } from "app/services/softnet/menu.service";
import { MatDialog } from "@angular/material/dialog";
import { CambiarClaveDialog } from "../cambiar-clave/cambiar-clave.component";
import { TranslateService } from "@ngx-translate/core";
import { language } from "app/shared/language/language.properties"
import { Subscription } from 'rxjs';
import { BroadcastService, MsalService } from '@azure/msal-angular';
import { environment } from "environments/environment";
import { LoggerService } from "../../../services/softnet/logger.service";
import { ConfirmPopupComponent } from "app/views/utils/confirm-popup/confirm-popup.component";
import { LOCAL_STORAGE_KEYS } from "assets/constantes/local-storage-keys.constante";

declare var grecaptcha: any;

@Component({
  selector: "app-signin",
  templateUrl: "./signin.component.html",
  styleUrls: ["./signin.component.css"],
})
export class SigninComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild(MatProgressBar) progressBar: MatProgressBar;
  @ViewChild(MatButton) submitButton: MatButton;

  signinForm: FormGroup;
  errorMsg: string;
  logoEmpresa: string;
  languages = language
  redirect: string;
  codGrupo: number;
  params;

  ruta: any[];
  availableLangs = [{
    name: 'EN',
    code: 'en',
    flag: 'flag-icon-us'
  }, {
    name: 'ES',
    code: 'es',
    flag: 'flag-icon-pe'
  }, {
    name: 'PT',
    code: 'pt',
    flag: 'flag-icon-pt'
  }]
  
  currentLang = null;
  JWT_TOKEN = "JWT_TOKEN";

  private _unsubscribeAll: Subject<any>;

  usernameFormControl: FormControl

  empresas: any[]

  subscriptions: Subscription[] = [];
  msalLoggedIn = false;

  ssoEnabled: boolean;
  translateEnabled: boolean;

  constructor(
    private jwtAuth: JwtAuthService,
    private router: Router,
    private renderer: Renderer2,
    private localStoreService: LocalStoreService,
    private loginService: LoginService,
    private menuService: MenuService,
    public matDialog: MatDialog,
    public translate: TranslateService,
    private broadcastService: BroadcastService,
    private msalService: MsalService,
    private log: LoggerService,
  ) {
    this._unsubscribeAll = new Subject();

    let idioma = localStoreService.getItem('idioma') || 'es'; 
    this.translate.use(idioma);
    this.localStoreService.setItem('idioma', idioma);
    this.currentLang = this.availableLangs.filter(l => { return l.code == idioma })[0]
  }

  ngOnInit() {
    this.validarURL();
    this.ssoEnabled = environment.msal.enabled;
    this.translateEnabled = environment.translate.enabled;

    const s = this.renderer.createElement('script');
    s.type = 'text/javascript';
    s.src = `https://www.google.com/recaptcha/api.js?render=${environment.captcha.key}`;
    s.text = '';
    this.renderer.appendChild(document.body, s);

    this.empresas = null;
    this.errorMsg = ""
    this.logoEmpresa = empresa.logo;
    this.msalLoggedIn = false;

    this.broadcastService.subscribe('msal:loginFailure', (error) => {
      this.submitButton.disabled = false;
      this.progressBar.mode = "determinate";
      this.errorMsg = "Se canceló la operación.";
    });

    this.usernameFormControl = new FormControl("", Validators.required)
    this.signinForm = new FormGroup({
      username: this.usernameFormControl,
      password: new FormControl("", Validators.required),
      rememberMe: new FormControl(true),
      empresa: new FormControl(null),
      idioma:new FormControl(null)
    });

  }

  checkMsalAccount() {
    this.msalLoggedIn = !!this.msalService.getAccount();
  }

  validarURL() {
    this.ruta = this.router.url.split("/");

    if(this.ruta.length > 3) {
      this.loginService.validarURL(this.ruta[this.ruta.length - 1]).subscribe(
        response => {
          if (response.estado) {
            this.redirect = response.path;
            this.params = { 
              codNotificacion: response.codNotificacion,
              codEmpresa: response.codigoEmpresa,
            };

            this.username = response.username;
            this.codGrupo = response.codigoGrupo;
            this.usernameFormControl.setValue(response.username)
            this.usernameFormControl.disable({ onlySelf: true })

            if(response.logged) {
              var currentSelectedEmpresa = this.localStoreService.getItem(LOCAL_STORAGE_KEYS.SELECTED_EMPRESA_ASOCIADA_KEY)
              if(currentSelectedEmpresa.codigoEmpresa != response.codigoEmpresa) {
                this.log.debug('Cambiando empresa seleccionada...')
                this.localStoreService.setItem(LOCAL_STORAGE_KEYS.SELECTED_EMPRESA_ASOCIADA_KEY, {codigoEmpresa: response.codigoEmpresa})
                
                this.menuService.obtenerPerfiles().subscribe(
                  response => {
                    if(response.estado) {
                      this.localStoreService.setItem(LOCAL_STORAGE_KEYS.PERFILES_KEY, response.perfiles)
                      this.router.navigate([this.redirect], { queryParams: this.params });
                    }
                  }
                )
              } else {
                this.router.navigate([this.redirect], { queryParams: this.params });
              }
            } else {
              this.gestionarRedireccionSinUsuarioNotAutenticado()
            }
          } else {
            this.redireccionarSession();
          }
        },
        err => {
          console.log('Error al validar URL: ', err);
          this.redireccionarSession();
        });
    } else {
      this.redireccionarSession();
    }
  }

  ngAfterViewInit() {
  }

  ngOnDestroy() {
    this._unsubscribeAll.next();
    this._unsubscribeAll.complete();
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  username: string
  password: string

  private ingresarPorCorreo() {
    this.errorMsg = "";
    this.submitButton.disabled = true;
    this.progressBar.mode = "indeterminate";
    
    let signinData = this.signinForm.value;

    this.jwtAuth
    .signin(signinData.empresa.codigoEmpresa + '-' + this.username + '-1', this.password)
    .subscribe(
      response => {
        this.ingresar();
        this.localStoreService.setItem('nombreGrupo', signinData.empresa.nombreCorto);
        this.localStoreService.setItem('razonSocialGrupo', signinData.empresa.razonSocial);
      },
      err => {
        this.ngOnInit()
        this.errorMsg = "Error de conexión"
      }
    )
  }

  private generatePass(): string {
    return Math.random()  // Generate random number, eg: 0.123456
          .toString(36)   // Convert  to base-36 : "0.4fzyo82mvyr"
          .slice(-8);     // Cut off last 8 characters : "yo82mvyr"
  }

  signin() {
    this.errorMsg = "";
    let signinData = this.signinForm.value;

    this.submitButton.disabled = true;
    this.progressBar.mode = "indeterminate";

    if (this.msalLoggedIn) {
      this.ingresarPorCorreo();
      return;
    }

    if (!signinData.empresa) {
      var recaptchaResponse;

      grecaptcha.ready(() => {
        grecaptcha.execute(environment.captcha.key).then(token => {
          recaptchaResponse = token;

          if (recaptchaResponse.length === 0) {
            this.submitButton.disabled = false;
            this.progressBar.mode = "determinate";
            this.errorMsg = "Recaptcha error";
            this.empresas = null;
            return;
          }

          this.jwtAuth.preSignin(signinData.username || this.usernameFormControl.value, signinData.password, recaptchaResponse)
            .subscribe(
              response => {
                if (response.estado) {
                  if(!this.redirect) this.username = signinData.username;
                  this.password = signinData.password;
    
                  this.signinForm.setControl('username', new FormControl({ value: signinData.username, disabled: true }))
                  this.signinForm.setControl('password', new FormControl({ value: signinData.password, disabled: true }))
    
                  this.empresas = response.info.empresas
    
                  this.submitButton.disabled = false;
                  this.progressBar.mode = "determinate";
    
                  if (this.empresas.length == 1) {
                    // ingresar al sistema con la unica empresa
                    this.signinForm.patchValue({
                      empresa: this.empresas[0]
                    })
    
                    this.signin()
                    return;
                  }
    
                  if(this.codGrupo > 0) {
                    let grupoSeleccionado = null;
    
                    for(let empresa of this.empresas) {
                      if(empresa.codigoEmpresa == this.codGrupo) 
                        grupoSeleccionado = empresa;
                    }
    
                    if(grupoSeleccionado) {
                      this.signinForm.patchValue({
                        empresa: grupoSeleccionado
                      })
    
                      this.signin();
                    }
                  }
                } else {
                  this.errorMsg = response.mensaje;
                  this.submitButton.disabled = false;
                  this.progressBar.mode = "determinate";
                }
              },
              err => {
                this.submitButton.disabled = false;
                this.progressBar.mode = "determinate";
                this.errorMsg = "Credenciales inválidas";
              }
            );
        })
      })
    } else {
      this.jwtAuth
        .signin(signinData.empresa.codigoEmpresa + '-' + this.username + '-0', this.password)
        .subscribe(
          response => {
              this.menuService.obtenerCambiarClave().subscribe(
                response => {
                  this.progressBar.mode = "determinate";
                  if(response.estado && response.cambiarClave) {
                    this.createCambiarClaveDialog().subscribe(
                      response => {
                        this.ingresar();
                      }
                    )
                  } else {
                    this.ingresar();
                  }
                  
                  this.localStoreService.setItem('nombreGrupo', signinData.empresa.nombreCorto);
                  this.localStoreService.setItem('razonSocialGrupo', signinData.empresa.razonSocial);
                }, err => {
                  this.jwtAuth.signout();
                  console.error('Error de conexión: ', err);
                }
              )
          },
          err => {
            this.ngOnInit()
            this.errorMsg = "Error de conexión"
          }
        )
    }

  }

  private ingresar() {
    this.menuService.obtenerPerfiles().subscribe(
      perfiles => {
        let idioma= this.localStoreService.getItem('idioma')!=null?this.localStoreService.getItem('idioma'):'es'; 
        this.localStoreService.setItem('idioma',idioma);

        this.localStoreService.setItem('perfiles', perfiles);

        if (this.redirect == null) { // si no viene de un url con codigo rediccionar por perfil
          let redirectTo = this.redirectTo(perfiles);
          if (redirectTo != null) this.redirect = redirectTo;
        }

        this.router.navigate([this.redirect], { queryParams: this.params });
        this.menuService.obtenerSociedades().subscribe(response => {
          if(response.estado) this.localStoreService.setItem('sociedades', response.sociedades);
        })
      },
      err => {
        console.error('Error al consultar perfiles: ', err);
      }
    )
  }

  createCambiarClaveDialog() : Observable<any> {
    let dialogRef = this.matDialog.open(CambiarClaveDialog, {
      width: '500px',
      maxWidth: '90%',
      maxHeight: '90%',
      disableClose: true,
      data: {
        antiguaClave: this.signinForm.value.password,
        antiguaClaveRequerido: false,
        disabledCancel: true,
        disabledClose: true,
      }
    })

    return dialogRef.afterClosed();
  }

  redirectTo(perfiles: any[]): string {
    let redirectTo = null;

    if(window.innerWidth > 599) return "/welcome";

    switch (perfiles[perfiles.length - 1].nombrePerfil) {
      case "ROLE_ADMIN": redirectTo = '/administracion/empresa'; break; //administrador
      case 15: redirectTo = '/welcome'; break; //administrador de division
      case "ROLE_APPROVER": redirectTo = '/procesos/pendiente'; break; //verificador
      case "ROLE_SIGNNER": redirectTo = '/procesos/pendiente'; break; //firmante
      case "ROLE_USER": redirectTo = '/procesos/pendiente'; break; //firmante      
      case "ROLE_USER": redirectTo = '/procesos/firmados'; break; //cliente
      case "ROLE_SUPER": redirectTo = '/gestion-documento/proceso'; break; //gestor de documentos
      case "ROLE_MANAGER": redirectTo = '/auditoria/reportes'; break; //consultor de reportes
      case 20: redirectTo = '/sistema/parametros'; break; //super-admin

      default: redirectTo = '/welcome';
    }

    return redirectTo;
  }

  changeLanguage(language) {
    this.translate.use(language);
    this.localStoreService.setItem('idioma', language);
  }

  setLang(lng) {
    this.currentLang = lng;
    this.translate.use(lng.code);
    this.localStoreService.setItem('idioma', lng.code);
  }

  goToForgotPassword() {
    this.router.navigateByUrl("/sessions/forgot-password");
  }

  msalLogin() {
    this.errorMsg = "";
    this.submitButton.disabled = true;
    this.progressBar.mode = "indeterminate";

    this.msalService.loginPopup().then(() => {
      this.checkMsalAccount();
      let account = this.msalService.getAccount();
      this.password = this.generatePass();

      this.loginService.preSigninPorCorreo(account.userName, this.password)
      .subscribe(
        response => {
          if (response.estado) {
            this.username = response.documentoIdentidad;
            this.empresas = response.info.empresas;

            if (this.empresas.length == 1) {
              this.signinForm.patchValue({
                empresa: this.empresas[0]
              })
              this.ingresarPorCorreo();
            }
          } else {
            this.errorMsg = response.mensaje;
          }
          this.submitButton.disabled = false;
          this.progressBar.mode = "determinate";
        },
        err => {
          this.ngOnInit()
          this.errorMsg = "Error de conexión"
        }
      )
    }); 
  }

  msalLogout() {
    this.errorMsg = "";
    this.submitButton.disabled = true;
    this.progressBar.mode = "indeterminate";

    this.msalService.logout();
  }

  private reestablecerValores() {
    this.signinForm.setControl('username', new FormControl({ value: this.signinForm.value.username, disabled: false }))
    this.signinForm.setControl('password', new FormControl({ value: this.signinForm.value.password, disabled: false }))
    this.signinForm.setControl('empresa', new FormControl({ value: undefined, disabled: false }))
    this.submitButton.disabled = false;
    this.progressBar.mode = "determinate";
    this.jwtAuth.signout();
  }

  private redireccionarSession() {
    const token: string = this.localStoreService.getItem(this.JWT_TOKEN);

    this.log.debugTable({token: token})

    if(token && token.length > -1) {
      this.log.debug("redireccionando por sesión...")
      this.router.navigate(["/welcome"]);
    }
  }

  private gestionarRedireccionSinUsuarioNotAutenticado() {
    var token = this.jwtAuth.getJwtToken()

    if(token) {
      const dialogRef = this.matDialog.open(ConfirmPopupComponent, {
        disableClose: true,
        width: '350px',
        data: {
          title: 'Cerrar sesión',
          disabledClose: true,
          mensaje: 'La ruta de redirección es para un usuario distinto al actual. ¿Desea cerrar la sesión actual?',
        }
      })

      dialogRef.afterClosed().subscribe(
        r => {
          if(r) {
            this.jwtAuth.clearTokenInformation();
          } else {
            this.redireccionarSession();
          }
        }
      )
    } else this.jwtAuth.clearTokenInformation();
  }

}
