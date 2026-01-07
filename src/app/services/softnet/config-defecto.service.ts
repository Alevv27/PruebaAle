import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from 'environments/environment';

@Injectable({ providedIn: 'root' })
export class ConfigDefectoService {
  private readonly base = `${environment.api.url}${environment.api.rutas.configuraciones.init}`;

  constructor(private http: HttpClient) {}

  crear(dto: any) {
    return this.http.post<any>(this.base, dto);
  }

  actualizar(id: number, dto: any) {
    return this.http.put<any>(`${this.base}/${id}`, dto);
  }

  obtener(id: number) {
    return this.http.get<any>(`${this.base}/${id}`);
  }

  eliminar(id: number) {
    return this.http.delete<any>(`${this.base}/${id}`);
  }

  activar(id: number) {
    return this.http.put<any>(`${this.base}/${id}/activar`, {});
  }

  desactivar(id: number) {
    return this.http.put<any>(`${this.base}/${id}/desactivar`, {});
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

  contar() {
    return this.http.get<number>(`${this.base}/count`);
  }

  eliminarHard(id: number) {
    return this.http.delete<void>(`${this.base}/${id}/hard`);
  }
}
