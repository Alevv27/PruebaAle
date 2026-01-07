import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment'
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UsuarioClienteService {

  constructor(public xsHttpApiService: HttpClient) { }

  listar() {
    // console.log(' api rest ',`${environment.api.url}${environment.api.rutas.usuario.init}`)
     return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.usuariocliente.init}`);
  }

  listaPerfil(usuario,empresa) {
    return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.usuariocliente.init}/listaPerfil/?usuario=${usuario}&empresa=${empresa}`);
  }
 
    
  update(param) {
    // console.log(' api rest ',`${environment.api.url}${environment.api.rutas.usuario.init}`)
    return this.xsHttpApiService.put<any>(`${environment.api.url}${environment.api.rutas.usuariocliente.init}`,param);
  }
 
  agregar(param) {
    // console.log(' api rest ',`${environment.api.url}${environment.api.rutas.usuario.init}`)
    return this.xsHttpApiService.post<any>(`${environment.api.url}${environment.api.rutas.usuariocliente.init}`,param);
  }

  eliminar(codUsuario, codEmpresa) {
    return this.xsHttpApiService.delete<any>(`${environment.api.url}${environment.api.rutas.usuariocliente.init}?codigo=`+codUsuario+`&codigoEmpresa=`+codEmpresa);
  }

  buscarUsuario(search, page, tipoCoincidencia) {
    return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.usuariocliente.init}/usuario?search=` + search + `&pages=` + page + '&tipoCoincidencia=' + tipoCoincidencia);
  }

  listarUsuarioPerfilEmpresa(search: string, fechaInicio: number, fechaFin: number, page: number, perfiles ? : any[]) : Observable<any> {
    let url : string = `${environment.api.url}${environment.api.rutas.usuariocliente.init}/buscarUsuarioExterno?search=` + search 
    + '&fechaInicio=' + fechaInicio + '&fechaFin=' + fechaFin + '&page=' + page;

    if(perfiles && perfiles.length > 0) {
      for(let perfil of perfiles)
        url += "&perfil=" + perfil.codigo;
    }

    return this.xsHttpApiService.get<any>(url);
  }

  consultarAsociacion(codUsuario : number, codEmpresa : number) : Observable<any> {
    return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.usuariocliente.init}/consultarAsociacion?codUsuario=` + codUsuario + '&codEmpresa=' + codEmpresa);
  }

  createUsuarioExterno(usuarioRequest) : Observable<any> {
    return this.xsHttpApiService.post<any>(`${environment.api.url}${environment.api.rutas.usuariocliente.init}/crearUsuarioExterno`, usuarioRequest);
  }

  modificarUsuarioExterno(usuarioRequest) : Observable<any> {
    return this.xsHttpApiService.put<any>(`${environment.api.url}${environment.api.rutas.usuariocliente.init}/modificarUsuario`, usuarioRequest);
  }

  updateUsuarioExterno(usuarioRequest) : Observable<any> {
    return this.xsHttpApiService.post<any>(`${environment.api.url}${environment.api.rutas.usuariocliente.init}/nuevoUsuario`, usuarioRequest);
  }

  obtenerInfoUsuarioExterno(codigoUsuario) : Observable<any> {
    return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.usuariocliente.init}/info?cu=${codigoUsuario}`);
  }

  eliminarUsuarioExterno(codUsuario, codEmpresa) : Observable<any> {
    return this.xsHttpApiService.delete<any>(`${environment.api.url}${environment.api.rutas.usuariocliente.init}?codigo=` + codUsuario + '&codigoEmpresa=' + codEmpresa)
  }

  enviarClave(codUsuario : number, codEmpresa : number, correo : string) : Observable<any> {
    return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.usuariocliente.init}/enviarClave?codUsuario=` + codUsuario + '&codEmpresa=' + codEmpresa + '&correo=' + correo)
  }

  excel(fechaInicio : number, fechaFin : number) : Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/JSON' });

    return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.usuariocliente.init}/excel?fechaInicio=` + fechaInicio + '&fechaFin=' + fechaFin, 
    { headers: headers, responseType: 'blob' as 'json', observe: 'response' as 'body' });
  }

  csv(fechaInicio : number, fechaFin : number) : Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/JSON' });

    return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.usuariocliente.init}/csv?fechaInicio=` + fechaInicio + '&fechaFin=' + fechaFin, 
    { headers: headers, responseType: 'blob' as 'json', observe: 'response' as 'body' });
  }

}