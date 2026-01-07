import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment'
import { Observable } from 'rxjs';

export interface Usuario {
  codigoUsuario: number;
  correo?: string | null;
  area?: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class UsuarioEmpresaService {

  constructor(public xsHttpApiService: HttpClient) { }

  listar() {
    // console.log(' api rest ',`${environment.api.url}${environment.api.rutas.usuario.init}`)
    return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.usuarioempresa.init}`);
  }

  listaPerfil(usuario, empresa) {
    return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.usuarioempresa.init}/listaPerfil/?usuario=${usuario}&empresa=${empresa}`);
  }

  listarUsuario(texto, page, tipoCoincidencia) {
    return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.usuarioempresa.init}/usuario?search=` + texto + `&pages=` + page + '&tipoCoincidencia=' + tipoCoincidencia);
  }

  listarUsuarioPerfilEmpresa(texto, page) {
    return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.usuarioempresa.init}/buscar?search=` + texto + `&page=` + page);
  }

  update(param) {
    return this.xsHttpApiService.put<any>(`${environment.api.url}${environment.api.rutas.usuarioempresa.init}`, param);
  }

  agregar(param) {
    return this.xsHttpApiService.post<any>(`${environment.api.url}${environment.api.rutas.usuarioempresa.init}`, param);
  }

  eliminar(codUsuario, codEmpresa) {
    return this.xsHttpApiService.delete<any>(`${environment.api.url}${environment.api.rutas.usuarioempresa.init}?codigo=` + codUsuario + `&codigoEmpresa=` + codEmpresa);
  }

  enviarClave(codigoUsuario, codigoEmpresa) {
    return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.usuarioempresa.init}/envioClave?codigoUsuario=` + codigoUsuario + `&correo=` + codigoEmpresa);
  }

  listarUsuarios(texto: string, fechaDesde: number, fechaFin) {
    return this.xsHttpApiService.get<any[]>(`${environment.api.url}${environment.api.rutas.usuarioempresa.init}/obtenerUsuarios?texto=`
      + texto + '&fechaInicio=' + fechaDesde + '&fechaFin=' + fechaFin);
  }

  listarUsuariosByPage(texto: string, fechaDesde: number, fechaFin, page: number, perfiles? : any[]) {
    let url = `${environment.api.url}${environment.api.rutas.usuarioempresa.init}/obtenerUsuariosbyPage?texto=`
    + texto + '&fechaInicio=' + fechaDesde + '&fechaFin=' + fechaFin + '&pages=' + page;

    if(perfiles && perfiles.length > 0) {
      for(let perfil of perfiles) {
        url += '&perfil=' + perfil.codigo;
      }
    }

    return this.xsHttpApiService.get<any[]>(url);
  }
  obtenerEmpresas(): Observable<any[]> {
    return this.xsHttpApiService.get<any[]>(`${environment.api.url}${environment.api.rutas.usuarioempresa.init}/empresas`);
  }

  obtenerPerfiles(): Observable<any[]> {
    return this.xsHttpApiService.get<any[]>(`${environment.api.url}${environment.api.rutas.usuarioempresa.init}/perfiles`);
  }

  obtenerEmpresasAsociadas(codUsuario: number, codEmpPadre: number): Observable<any[]> {
    return this.xsHttpApiService
      .get<any[]>(`${environment.api.url}${environment.api.rutas.usuarioempresa.init}/empresasAsociadas?codigoUsuario=` + codUsuario + '&codEmpPadre=' + codEmpPadre);
  }

  obtenerPerfilesAsociados(codUsuario: number, codEmpPadre: number): Observable<any[]> {
    return this.xsHttpApiService
      .get<any[]>(`${environment.api.url}${environment.api.rutas.usuarioempresa.init}/perfilesAsociados?codigoUsuario=` + codUsuario + '&codEmpPadre=' + codEmpPadre);
  }

  saveUsuario(usuario: any): Observable<any> {
    return this.xsHttpApiService
      .post<any>(`${environment.api.url}${environment.api.rutas.usuarioempresa.init}/nuevoUsuario`, usuario)
  }

  consultarAsociacion(codUsuario: number): Observable<any> {
    return this.xsHttpApiService
      .get<any>(`${environment.api.url}${environment.api.rutas.usuarioempresa.init}/consultarAsociacion?codUsuario=` + codUsuario)
  }

  excel(texto: string, fechaInicio: number, fechaFin: number): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/JSON' });
    return this.xsHttpApiService.get(`${environment.api.url}${environment.api.rutas.usuarioempresa.init}/excel?search=` + texto + "&fechaInicio=" + fechaInicio + "&fechaFin=" + fechaFin,
      { headers: headers, responseType: 'blob' as 'json', observe: 'response' as 'body' })
  }

  csv(texto: string, fechaInicio: number, fechaFin: number): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/JSON' });
    return this.xsHttpApiService.get(`${environment.api.url}${environment.api.rutas.usuarioempresa.init}/csv?search=` + texto + "&fechaInicio=" + fechaInicio + "&fechaFin=" + fechaFin,
      { headers: headers, responseType: 'blob' as 'json', observe: 'response' as 'body' })
  }

  getDatosUsuario(): Observable<Usuario | null> {
    return this.xsHttpApiService.get<Usuario | null>(
      `${environment.api.url}${environment.api.rutas.usuario.init}/datos`
    );
  }

}
