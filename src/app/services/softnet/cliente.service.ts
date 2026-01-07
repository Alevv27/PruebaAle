import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment'
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ClienteService {

  constructor(public xsHttpApiService: HttpClient) { }

  listar(): any {
    return this.xsHttpApiService.get(`${environment.api.url}${environment.api.rutas.cliente.init}`);
  }

  insert(empresa) : Observable<any> {
    return this.xsHttpApiService.post<any>(`${environment.api.url}${environment.api.rutas.cliente.init}`, empresa);
  }

  update(empresa): any {
    return this.xsHttpApiService.put<any>(`${environment.api.url}${environment.api.rutas.cliente.init}`, empresa);
  }

  delete(codEmpresa : number) : Observable<any> {
    return this.xsHttpApiService.delete<any>(`${environment.api.url}${environment.api.rutas.cliente.init}?codEmpresa=` + codEmpresa);
  }

  excel(texto : string) : Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/JSON' });
    return this.xsHttpApiService.get(`${environment.api.url}${environment.api.rutas.cliente.init}/excel?search=` + texto,
    { headers: headers, responseType: 'blob' as 'json', observe: 'response' as 'body' })
   }

   csv(texto : string) : Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/JSON' });
    return this.xsHttpApiService.get(`${environment.api.url}${environment.api.rutas.cliente.init}/csv?search=` + texto, 
    { headers: headers, responseType: 'blob' as 'json', observe: 'response' as 'body' })
   }

}
