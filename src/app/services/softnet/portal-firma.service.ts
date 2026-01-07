import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment'
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PortalFirmaService {

  constructor(public xsHttpApiService: HttpClient) { }

/*   obtenerPerfiles(): Observable<any> {
    return this.xsHttpApiService.get(`${environment.api.url}login/obtenerPerfiles`);
  } */

  listar(codigoEmpresa): Observable<any> {
    return this.xsHttpApiService.get(`${environment.api.url}${environment.api.rutas.portalfirma.init}?codigoEmpresa=`+codigoEmpresa);
  }

  listarPF(page, texto, param, firmados) {
    let url : string = `${environment.api.url}${environment.api.rutas.portalfirma.init}?search=` + texto + '&pages=' + page;

/*     if(firmados != null) url += '&firmados=' + firmados; */

    return this.xsHttpApiService.post<any>(
      url,
      param
    );
  }

  registrarPF(param) {
    let url : string = `${environment.api.url}${environment.api.rutas.portalfirma.init}/registrar`;

    return this.xsHttpApiService.post<any>(
      url,
      param
    );
  }
  registrarPFMultiplePos(param) {
    let url : string = `${environment.api.url}${environment.api.rutas.portalfirma.init}/RegistrarPFMultiplePos`;

    return this.xsHttpApiService.post<any>(
      url,
      param
    );
  }

  modificar(param) {
    let url : string = `${environment.api.url}${environment.api.rutas.portalfirma.init}`;

    return this.xsHttpApiService.put<any>(
      url,
      param
    );
  }

  enviarDocumento(codigoPrincipal:string[], correos: string[], mensaje?: string) {
    let url : string = `${environment.api.url}${environment.api.rutas.portalfirma.init}/enviarDocumento?codigoPrincipal=${codigoPrincipal}`;

    for(let correo of correos) {
      url += `&correo=${correo}`;
    }

    if(mensaje) {
      url += `&mensaje=${mensaje}`
    }

    return this.xsHttpApiService.get<any>(url);
  }

  excel(params) : Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/JSON' });
    return this.xsHttpApiService.post(
      `${environment.api.url}${environment.api.rutas.portalfirma.init}/excel`, 
      params,
      { headers: headers, responseType: 'blob' as 'json', observe: 'response' as 'body' }
    );
  }

  csv(params) : Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/JSON' });
    return this.xsHttpApiService.post(
      `${environment.api.url}${environment.api.rutas.portalfirma.init}/csv`, 
      params,
      { headers: headers, responseType: 'blob' as 'json', observe: 'response' as 'body' }
    );
  }

  descargarDocumentos(documentos: any[]) : Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/JSON' });
    return this.xsHttpApiService.post(
      `${environment.api.url}${environment.api.rutas.portalfirma.init}/descargarDocumentos`, 
      documentos,
      { headers: headers, responseType: 'blob' as 'json', observe: 'response' as 'body' }
    );
  }

  firmarCliente(body: any) : Observable<any> {
    return this.xsHttpApiService.post(
      `${environment.api.url}${environment.api.rutas.portalfirma.init}/firmarCliente`,
      body
    )
  }

  postFirma(body, estado) : Observable<any> {
    return this.xsHttpApiService.post(`${environment.api.url}${environment.api.rutas.portalfirma.init}/postFirma?estado=${estado}`, body);
  }

  compartirDocumentos(correosDocumentos:any) {
    let url : string = `${environment.api.url}${environment.api.rutas.portalfirma.init}/shareDocuments`;
    return this.xsHttpApiService.post<any>(url,correosDocumentos);
  } 
  preFirmaClienteMultiple(body) : Observable<any> {
    return this.xsHttpApiService.post<any>(`${environment.api.url}${environment.api.rutas.portalfirma.init}/firmaMultipleDocumentos/preFirma`, body)
  }

  postFirmaClienteMultiple(body) : Observable<any> {
    return this.xsHttpApiService.post<any>(`${environment.api.url}${environment.api.rutas.portalfirma.init}/firmaMultipleDocumentos/postFirma`, body)
  }
}
