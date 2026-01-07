import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment'
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CertificadoService {

  constructor(public xsHttpApiService: HttpClient) { }


  listar(sinCertificados? : boolean): any {
    let url : string = `${environment.api.url}${environment.api.rutas.certificado.init}`;
    if(sinCertificados) url += `?sc=${sinCertificados}`;
    return this.xsHttpApiService.get(url);
  }

  modificarOrigenCertificado(tipoOrigenCertificado) : Observable<any> {
    return this.xsHttpApiService.put(`${environment.api.url}${environment.api.rutas.certificado.init}/modificarOrigenCertificado?origenCertificado=${tipoOrigenCertificado}`, null);
  }

  modificarCertificado(codigoEmpresa : number, certificadoSerie : string): any {
    return this.xsHttpApiService.put(`${environment.api.url}${environment.api.rutas.certificado.init}?codigoEmpresa=` 
      + codigoEmpresa + '&certificadoSerie=' + certificadoSerie, null);
  }

  solicitarEnrolamiento() : Observable<any> {
    return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.certificado.init}/solicitarEnrolamiento`);
  }

  obtenerTipoAprobacion(enviarOTPCode: boolean) : Observable<any> {
    return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.certificado.init}/obtenerTipoAprobacion?et=${enviarOTPCode}`)
  }

  modificarTipoAprobacion(tipoAprobacion: number) : Observable<any> {
    return this.xsHttpApiService.put<any>(`${environment.api.url}${environment.api.rutas.certificado.init}/modificarTipoAprobacion?ta=${tipoAprobacion}`, null)
  }

}
