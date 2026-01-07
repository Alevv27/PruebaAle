import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment'
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ParametroService {

  constructor(public xsHttpApiService: HttpClient) { }

  listar() {
     return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.parametro.init}`);
   }
 
  update(param) {
    return this.xsHttpApiService.put<any>(`${environment.api.url}${environment.api.rutas.parametro.init}`,param);
  }
 
  sincronizar() : Observable<any> {
    return this.xsHttpApiService.get<any>(`${environment.api.url}reporte/sincronizar`);
  }

  fileParametros() : Observable<any> {
    return this.xsHttpApiService.get<any>(`${environment.api.url}file/parametros`);
  }

  listarGrupos() : Observable<any> {
    return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.parametro.init}/grupos/all`)
  }

  listarTipoProceso() : Observable<any> {
    return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.parametro.init}/tipoProceso/all`)
  }

}
