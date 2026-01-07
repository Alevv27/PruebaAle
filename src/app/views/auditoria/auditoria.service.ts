import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { environment } from 'environments/environment';

export class FilterDate {
  constructor() {}

  fechaInicio: Date;
  fechaFin: Date;
}

@Injectable()
export class AuditoriaService {
  items: any[];
  
  constructor(
    private http: HttpClient
  ) {}
  
  getReporteConsumo(filterDate: FilterDate) : Observable<any> {
     return this.http.post(`${environment.api.url}consumo/consultar`, filterDate);
  }

}
