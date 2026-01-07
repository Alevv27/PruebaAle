import { Injectable } from "@angular/core";
import { HttpClient, HttpResponse, HttpHeaders } from "@angular/common/http";
import { environment } from "../../../environments/environment";
import { Observable } from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class ReporteService {

  constructor(public xsHttpApiService: HttpClient) {}

  obtenerSociedades() : Observable<any> {
    return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.reporte.init}/obtenerEmpresas`);
  }

  listarNotificacion(page, texto, param, codEmpresaSociedad) {
    return this.xsHttpApiService.post<any>(
      `${environment.api.url}${environment.api.rutas.reporte.init}/notificacion?search=` +
        texto +
        `&pages=` + page + 
        '&codEmpresaSociedad=' + codEmpresaSociedad,
      param
    );
  }

  eliminar(codigoNotificacion : number, motivo : string) : Observable<any> {
    return this.xsHttpApiService.delete(`${environment.api.url}${environment.api.rutas.reporte.init}/` 
    + codigoNotificacion + '?motivo=' + motivo);
  }

  descargarExcel(texto, param, codEmpresaSociedad) : Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/JSON' });
    return this.xsHttpApiService.post(
      `${environment.api.url}${environment.api.rutas.reporte.init}/excel?search=` +
      texto +
      '&codEmpresaSociedad=' + codEmpresaSociedad,
      param,
      { headers: headers, responseType: 'blob' as 'json', observe: 'response' as 'body' }
    );
  }

  descargarCSV(texto, param, codEmpresaSociedad) : Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/JSON' });
    return this.xsHttpApiService.post(
      `${environment.api.url}${environment.api.rutas.reporte.init}/csv?search=` +
      texto +
      '&codEmpresaSociedad=' + codEmpresaSociedad,
      param,
      { headers: headers, responseType: 'blob' as 'json', observe: 'response' as 'body' }
    );
  }
  
}
