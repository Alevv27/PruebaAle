import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment'
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {

  constructor(public xsHttpApiService: HttpClient) { }


  login(email, password) {
    const body = `grant_type=password&username=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`;
    return this.xsHttpApiService.post<any>(`${environment.api.url}${environment.api.rutas.auth.login}`, body, {
      headers: new HttpHeaders().set('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8').set('Authorization', 'Basic ' + btoa(environment.configuration.security.tokenUserName + ':' + environment.configuration.security.tokenPassName))
    });
  }

  getUsuario() {
    return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.usuario.init}/porID`);
  }


  getUsuarioDatos() {
    return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.usuario.init}/porIDDatosCompletos`);
  }

  listar(page, texto, fechaDesde?, fechaHasta?) {
    return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.usuario.init}?search=` + texto + `&pages=` + page);
  }

  insert(param) {
    return this.xsHttpApiService.post<any>(`${environment.api.url}${environment.api.rutas.usuario.init}`, param);
  }

  update(param) {
    return this.xsHttpApiService.put<any>(`${environment.api.url}${environment.api.rutas.usuario.init}`, param);
  }

  updateDatos(param) {
    return this.xsHttpApiService.put<any>(`${environment.api.url}${environment.api.rutas.usuario.init}/updateDatos`, param);
  }

  delete(id) {
    return this.xsHttpApiService.delete<any>(`${environment.api.url}${environment.api.rutas.usuario.init}/` + id);
  }

  getListTipoDocumentos(): Observable<any> {
    return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.usuario.init}/tiposDocumentos`);
  }

  excel(texto: string): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/JSON' });
    return this.xsHttpApiService.get(`${environment.api.url}${environment.api.rutas.usuario.init}/excel?search=` + texto,
      { headers: headers, responseType: 'blob' as 'json', observe: 'response' as 'body' })
  }

  csv(texto: string): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/JSON' });
    return this.xsHttpApiService.get(`${environment.api.url}${environment.api.rutas.usuario.init}/csv?search=` + texto,
      { headers: headers, responseType: 'blob' as 'json', observe: 'response' as 'body' })
  }

  obtenerImagenFirmaActual() : Observable<any> {
    return this.xsHttpApiService.get(`${environment.api.url}${environment.api.rutas.file.init}/obtenerImagenFirma`);
  }

  obtenerImagenFirmaActualPorEmpresa(codigoEmpresa) : Observable<any> {
    return this.xsHttpApiService.get(`${environment.api.url}${environment.api.rutas.file.init}/obtenerImagenFirmaPorEmpresa?codigoEmpresa=` + codigoEmpresa);
  }

  guardarImagenFirma(body): Observable<any> {
    return this.xsHttpApiService.post(
      `${environment.api.url}${environment.api.rutas.file.init}/guardarImagenFirma`,
      body
    );
  }

  anularImagenFirma(body): Observable<any> {
    return this.xsHttpApiService.post(
      `${environment.api.url}${environment.api.rutas.file.init}/anularImagenFirma`,
      body
    );
  }

}
