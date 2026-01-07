import { Injectable } from "@angular/core";
import { LocalStoreService } from "../local-store.service";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Router } from "@angular/router";
import { map, catchError } from "rxjs/operators";
import { throwError, Observable, Subject } from "rxjs";
import { environment } from "environments/environment";
import { MsalService } from '@azure/msal-angular';
import { LOCAL_STORAGE_KEYS } from "assets/constantes/local-storage-keys.constante";

@Injectable({
  providedIn: "root",
})
export class JwtAuthService {
  token;
  isAuthenticated: Boolean;
  signingIn: Boolean;
  JWT_TOKEN = "JWT_TOKEN";
  JWT_REFRESH_TOKEN = "JWT_REFRESH_TOKEN";
  APP_USER = "EGRET_USER";

  //WACC
  constructor(
    private ls: LocalStoreService,
    private http: HttpClient,
    private router: Router,
    private msalService: MsalService
  ) { }

  public preSignin(username, password, recaptchaResponse) : Observable<any> {
    return this.http.post(`${environment.api.url}${environment.api.rutas.auth.prelogin}`, {
      username: username,
      password: password,
      recaptchaResponse: recaptchaResponse
    });
  }

  public signin(username, password) {
    this.signingIn = true;
    const body = `grant_type=password&username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`;
    return this.http.post(`${environment.api.url}${environment.api.rutas.auth.login}`, body, {
      headers: new HttpHeaders().set('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8').set('Authorization', 'Basic ' + btoa(environment.configuration.security.tokenUserName + ':' + environment.configuration.security.tokenPassName))
    })
      .pipe(
        map((res: any) => {
          this.ls.setItem(this.JWT_TOKEN, res.access_token);
          this.ls.setItem(this.JWT_REFRESH_TOKEN, res.refresh_token);
          this.ls.setItem('codigoUsuario', res.codigoUsuario);
          this.signingIn = false;
          return res;
        }),
        catchError((error) => {
          return throwError(error);
        })
      );
  }

  private refresh(refreshToken): Observable<any> {
    const body = `grant_type=refresh_token&refresh_token=${encodeURIComponent(refreshToken)}`;
    const headers = new HttpHeaders().set('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8').set('Authorization', 'Basic ' + btoa(environment.configuration.security.tokenUserName + ':' + environment.configuration.security.tokenPassName))
    return this.http.post(
      `${environment.api.url}${environment.api.rutas.auth.login}`,
      body,
      { headers: headers }
    );
  }

  refreshingToken: boolean = false;
  refreshTokenObservable: Subject<boolean>

  public refreshToken(): Observable<boolean> {
    if (!this.refreshingToken) {
      this.refreshingToken = true;
      this.refreshTokenObservable = new Subject<boolean>();

      let refreshToken = this.ls.getItem(this.JWT_REFRESH_TOKEN);
      this.ls.setItem(this.JWT_REFRESH_TOKEN, undefined);
      this.ls.setItem(this.JWT_TOKEN, undefined);
      this.token = undefined;

      this.refresh(refreshToken).subscribe(
        response => {
          this.ls.setItem(this.JWT_TOKEN, response.access_token);
          this.ls.setItem(this.JWT_REFRESH_TOKEN, response.refresh_token);
          this.token = response.access_token;

          this.refreshTokenObservable.next(true);
          this.refreshingToken = false;
        },
        error => {
          console.error('No se pudo actualizar el token: ' + error);
          this.signout();
          this.refreshTokenObservable.next(false);
        }
      );

      return this.refreshTokenObservable;
    }

    return this.refreshTokenObservable;
  }

  public signout() {
    this.setUserAndToken(undefined, undefined, false);
    
    this.router.navigateByUrl("");
  }

  isLoggedIn(): Boolean {
    return !!this.getJwtToken();
  }

  getJwtToken() : string {
    var token: string = this.ls.getItem(this.JWT_TOKEN);
    if(token && token.length > 10) return token
    return null; 
  }

  getUser() {
    return this.ls.getItem(this.APP_USER);
  }

  setUserAndToken(token: String, data: any, isAuthenticated: Boolean) {
    this.isAuthenticated = isAuthenticated;
    this.token = token;

    this.ls.setItem(this.JWT_TOKEN, token);
    this.ls.setItem(this.APP_USER, data);
  }

  clearTokenInformation() {
    this.setUserAndToken(undefined, undefined, false);
    this.ls.setItem(LOCAL_STORAGE_KEYS.SELECTED_EMPRESA_ASOCIADA_KEY, undefined);
    this.ls.setItem(LOCAL_STORAGE_KEYS.EMPRESAS_ASOCIADAS_KEY, undefined);
    this.ls.setItem(LOCAL_STORAGE_KEYS.PERFILES_KEY, undefined);
  }

}
