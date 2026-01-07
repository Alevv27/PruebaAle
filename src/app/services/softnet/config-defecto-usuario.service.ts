import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from 'environments/environment';
import { Observable } from 'rxjs';
@Injectable({ providedIn: 'root' })
export class ConfigDefectoUsuarioService {
  private readonly base = `${environment.api.url}${environment.api.rutas.configuracionesDetalle.init}`;

  constructor(private http: HttpClient) {}

  crear(dto: any) {
    return this.http.post<any>(this.base, dto);
  }

  actualizar(dto: any) {
    return this.http.put<any>(this.base, dto);
  }
  desactivarEstado (dto: any) {
    return this.http.put<any>(`${this.base}/desactivarEstado`, dto);
  }
  obtener(c: number, e: number, u: number, t: number) {
    return this.http.get<any>(`${this.base}/${c}/${e}/${u}/${t}`);
  }

  eliminar(c: number, e: number, u: number, t: number) {
    return this.http.delete<void>(`${this.base}/${c}/${e}/${u}/${t}`);
  }

  activar(c: number, e: number, u: number, t: number) {
    return this.http.put<any>(`${this.base}/${c}/${e}/${u}/${t}/activar`, {});
  }

  desactivar(c: number, e: number, u: number, t: number) {
    return this.http.put<any>(`${this.base}/${c}/${e}/${u}/${t}/desactivar`, {});
  }

  listar(page: number, size: number, estado?: number) {
    let params = new HttpParams()
      .set('page', String(page))
      .set('size', String(size));
    if (estado !== undefined && estado !== null) {
      params = params.set('estado', String(estado));
    }
    return this.http.get<any[]>(this.base, { params });
  }

  listarPorConfiguracion(codConfiguracion: number, estado?: number): Observable<any[]> {
    const url = `${this.base}/por-config/${codConfiguracion}`;
    const params = estado == null ? undefined : new HttpParams().set('estado', String(estado));
    return this.http.get<any[]>(url, { params });
  }

  contar() {
    return this.http.get<number>(`${this.base}/count`);
  }
}
