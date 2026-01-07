import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { UsuarioComentario } from 'app/shared/models/usuario-comentario';
import { environment } from 'environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UsuarioComentarioService {

  private httpHeaders = new HttpHeaders({'Content-Type':'application/json'})
  constructor(private httpClient:HttpClient) { }

  public guardarComentario(comentario : UsuarioComentario): Observable<any>{
    return this.httpClient.post(`${environment.api.url}${environment.api.rutas.usuarioComentario.init}`,comentario)
  }

  public getComentarios(idNotificacion : number,marcarLectura:boolean):Observable<any>{
    return this.httpClient.get(`${environment.api.url}${environment.api.rutas.usuarioComentario.init}/getComentarios?idNotificacion=` + idNotificacion + `&ml=${marcarLectura || false}`);
  }

  public getComentarioID(idComentario : number):Observable<any>{
    return this.httpClient.get(`${environment.api.url}${environment.api.rutas.usuarioComentario.init}/getUsuarioComentario?idComentario=`+idComentario);
  }
  
  public actualizarComentario(comentario : UsuarioComentario):Observable<any>{
    return this.httpClient.put(`${environment.api.url}${environment.api.rutas.usuarioComentario.init}`, comentario , { headers: this.httpHeaders });
  }

  public eliminarComentario(idComentario : number):Observable<any>{
    return this.httpClient.delete(`${environment.api.url}${environment.api.rutas.usuarioComentario.init}/${idComentario}`);
  }

}
