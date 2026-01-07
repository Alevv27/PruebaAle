import { Component, OnInit, Renderer2, ViewChild } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatProgressBar } from '@angular/material/progress-bar';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { empresa } from "../../../shared/util/empresa"
import { RecuperarService } from 'app/services/softnet/recuperar.service';
import { ToastService } from 'app/shared/services/toast-service';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { TranslateService } from "@ngx-translate/core";
import {language} from "app/shared/language/language.properties"
import { LocalStoreService } from 'app/shared/services/local-store.service';
import { environment } from 'environments/environment';
declare var grecaptcha: any;

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css']
})
export class ForgotPasswordComponent implements OnInit {
  logoEmpresa = ""

  @ViewChild(MatProgressBar) progressBar: MatProgressBar;
  @ViewChild(MatButton) submitButton: MatButton;
  
  userEmail;
  signinForm: FormGroup;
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
  operacion : string;

  mensajeError : string = null;

  languages = language

  translateEnabled: boolean
  enviandoCorreo: boolean;

  constructor(
    private activatedRoute : ActivatedRoute,
    private router : Router,
    private renderer : Renderer2,
    private recuperarService : RecuperarService,
    private toastService : ToastService,
    public translate: TranslateService,
    private localStorage: LocalStoreService
  ) {
    let idioma = localStorage.getItem('idioma') || 'es'; 
    this.translate.use(idioma);
    this.currentLang = this.availableLangs.filter(l => { return l.code == idioma })[0];
  }

  ngOnInit() {
    this.translateEnabled = environment.translate.enabled;

    const s = this.renderer.createElement('script');
    s.type = 'text/javascript';
    s.src = `https://www.google.com/recaptcha/api.js?render=${environment.captcha.key}`;
    s.text = '';
    this.renderer.appendChild(document.body, s);

    this.logoEmpresa = empresa.logo

    this.operacion = this.activatedRoute.snapshot.queryParams['operacion'];

    if(this.operacion) {
      this.signinForm = new FormGroup({
        nuevaClave: new FormControl("", Validators.required),
        repNuevaClave: new FormControl("", Validators.required)
      });
    } else {
      this.signinForm = new FormGroup({
        username: new FormControl("", Validators.required),
        email: new FormControl("", Validators.required),
      });
    }
  }

  submitEmail() {
    this.progressBar.mode = 'indeterminate';
    this.enviandoCorreo = true;
    grecaptcha.ready(() => {
      grecaptcha.execute(environment.captcha.key).then((token) => {
        const recaptchaResponse = token;

        if (recaptchaResponse.length === 0) {
          this.submitButton.disabled = false;
          this.progressBar.mode = "determinate";
          this.enviandoCorreo = false;
          this.toastService.showError("Recaptcha error", "Error");
          return;
        }

        this.recuperarService.recuperar(this.signinForm.value.username, 
          this.signinForm.value.email, recaptchaResponse).subscribe(
            (next : any) => {
              this.progressBar.mode = 'determinate'
              this.enviandoCorreo = false;
              if(next.estado) {
                this.toastService.showSuccess(next.mensaje, "Éxito");
                  this.goToSignin();
              } else 
                this.toastService.showError(next.mensaje, "Error");
            }, 
            (err : HttpErrorResponse) => {
              this.progressBar.mode = 'determinate';
              this.toastService.showError("Error de conexión. Intentelo más tarde", "Error");
            }
          )
      })
    })
  }

  submitEmailPost() {
    this.progressBar.mode = 'indeterminate';
    this.enviandoCorreo = true;
    grecaptcha.ready(() => {
      grecaptcha.execute(environment.captcha.key).then((token) => {
        const recaptchaResponse = token;
        this.signinForm.value.recaptchaResponse = recaptchaResponse;
        if (this.signinForm.value.recaptchaResponse.length === 0) {
          this.progressBar.mode = "determinate";
          this.enviandoCorreo = false;
          this.toastService.showError("Recaptcha error", "Error");
          return;
        }
        
        this.recuperarService.recuperarPost(this.signinForm.value.username, 
          this.signinForm.value.email, this.signinForm.value.recaptchaResponse).subscribe(
            (next : any) => {
              this.progressBar.mode = 'determinate'
              this.enviandoCorreo = false;
              if(next.estado) {
                this.toastService.showSuccess(next.mensaje, "Éxito");
                  this.goToSignin();
              } else 
                this.toastService.showError(next.mensaje, "Error");
                this.enviandoCorreo = false;
                
            }, 
            (err : HttpErrorResponse) => {
              this.progressBar.mode = 'determinate';
              this.enviandoCorreo = false;
              this.toastService.showError("Error de conexión. Intentelo más tarde", "Error");
            }
          )
      })
    })
  }

  submitNuevaClave() {
    if(this.signinForm.value.nuevaClave === this.signinForm.value.repNuevaClave) {
      this.progressBar.mode = 'indeterminate'

      this.recuperarService.cambiarClave(this.operacion, this.signinForm.value.nuevaClave)
        .subscribe(
          (next : any) => {
            this.progressBar.mode = 'determinate'
  
            if(next.estado) {
              this.toastService.showSuccess(next.mensaje, "Éxito");
              this.goToSignin();
            } else 
              this.toastService.showWarning(next.mensaje, "Error");
          }, 
          err => {
            this.progressBar.mode = 'determinate'
            console.log("Error: " + err);
            this.toastService.showError("Error de conexión", "Error")
          }
      )
    } else {
      this.mensajeError = "Las contraseñas no coinciden"
    }
  }

  setLang(lng) {
    this.currentLang = lng;
    this.translate.use(lng.code);
    this.localStorage.setItem('idioma', lng.code);
  }

  goToSignin() {
    this.router.navigateByUrl("");
  }

}
