import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment'
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EmpresaService {

  constructor(public xsHttpApiService: HttpClient) { }

  listar(): any {
    return this.xsHttpApiService.get(`${environment.api.url}${environment.api.rutas.empresa.init}`);
  }

  insert(empresa: any): Observable<any> {
    return this.xsHttpApiService.post(`${environment.api.url}${environment.api.rutas.empresa.init}`, empresa);
  }

  update(params): any {
    return this.xsHttpApiService.put(`${environment.api.url}${environment.api.rutas.empresa.init}`, params);
  }

  delete(codEmpresa : number) : Observable<any> {
    return this.xsHttpApiService.delete(`${environment.api.url}${environment.api.rutas.empresa.init}?codEmpresa=` + codEmpresa);
  }

  excel(): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/JSON' });
    return this.xsHttpApiService.get(`${environment.api.url}${environment.api.rutas.empresa.init}/excel`,
      { headers: headers, responseType: 'blob' as 'json', observe: 'response' as 'body' })
  }

  csv(): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/JSON' });
    return this.xsHttpApiService.get(`${environment.api.url}${environment.api.rutas.empresa.init}/csv`,
      { headers: headers, responseType: 'blob' as 'json', observe: 'response' as 'body' })
  }

}
