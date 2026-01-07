import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment'
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { LocalStoreService } from 'app/shared/services/local-store.service';

export class CambiarClaveRequest {
  antiguaClave : string;
  nuevaClave : string;
}

@Injectable({
  providedIn: 'root'
})
export class LoginService {

  constructor(
    public xsHttpApiService: HttpClient,
    private localStorage: LocalStoreService,
  ) { }

  obtenerUsuario(cifrado): Observable<any> {
    return this.xsHttpApiService.get(`${environment.api.url}${environment.api.rutas.login.obtenerUsuario}?parametro=` + cifrado);
  }

  validarURL(url): any {
    return this.xsHttpApiService.get(`${environment.api.url}${environment.api.rutas.login.validar}?parametro=`+url);
  }

  consultarEmpresas(codEmpresa : number) : Observable<any> {
    return this.xsHttpApiService.get<any>(`${environment.api.url}login/consultarEmpresas?codEmpresa=` + codEmpresa)
      .pipe(
        map(response => {
          if(response.estado) {
            this.localStorage.setItem('EGRET_USER', {
              codigoUsuario: response.codigoUsuario,
              ruc: response.ruc,
              role: "SA",
              rol: response.rol,
              sociedades: response.sociedades,
            })
          }
          return response
        })
      )
  }

  cambiarClave(body: CambiarClaveRequest, antiguaClaveRequerido) : Observable<any> {
    return this.xsHttpApiService.post<any>(`${environment.api.url}login/cambiarClave?claveRequerido=`+antiguaClaveRequerido , body);
  }

  preSigninPorCorreo(correo, password) : Observable<any> {
    return this.xsHttpApiService.post(`${environment.api.url}${environment.api.rutas.auth.preloginPorCorreo}`, {
      username: correo,
      password: password
    });
  }
  
}
