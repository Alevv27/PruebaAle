import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment'
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MenuService {
  constructor(public xsHttpApiService: HttpClient) { }

  obtenerPerfiles(): Observable<any> {
    return this.xsHttpApiService.get(`${environment.api.url}login/obtenerPerfiles`);
  }

  listar(): any {
    return this.xsHttpApiService.get(`${environment.api.url}${environment.api.rutas.menu.init}`);
  }

  obtenerDatosAyuda(): Observable<any> {
    return this.xsHttpApiService.get(`${environment.api.url}${environment.api.rutas.menu.init}/ayuda`);
  }

  obtenerLogoGrupo() : Observable<any> {
    return this.xsHttpApiService.get(`${environment.api.url}${environment.api.rutas.menu.init}/logoGrupo`)
  }

  obtenerImagenBienvenida() : Observable<any> {
    return this.xsHttpApiService.get(`${environment.api.url}${environment.api.rutas.menu.init}/imagenBienvenida`)
  }

  obtenerSociedades() : Observable<any> {
    return this.xsHttpApiService.get(`${environment.api.url}${environment.api.rutas.menu.init}/sociedades`)
  }

  obtenerCambiarClave() : Observable<any> {
    return this.xsHttpApiService.get(`${environment.api.url}${environment.api.rutas.menu.init}/obtenerCambiarClave`)
  }

}
