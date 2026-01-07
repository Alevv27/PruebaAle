import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse, HttpHeaders } from "@angular/common/http";
import { environment } from "../../../environments/environment";
import { Observable } from "rxjs";
@Injectable({
  providedIn: 'root'
})
export class ConfiguracionFirmaUsuarioService {

  constructor(public xsHttpApiService: HttpClient) {}

  getConfiguracionesDeFirmasEnDocumento(codDocumento){
    return this.xsHttpApiService.get<any>(
        `${environment.api.url}${environment.api.rutas.configuracionfu.init}/${codDocumento}`);
    
  }

  guardarConfiguracionDeFirmas(configuraciones) {
    return this.xsHttpApiService.post<any>(
      `${environment.api.url}${environment.api.rutas.configuracionfu.init}/guardar`, 
      configuraciones
    );
  }
  guardarConfiguracionDeFirmaEnDocumento(configuracion,coddocumento) {
    return this.xsHttpApiService.post<any>(
      `${environment.api.url}${environment.api.rutas.configuracionfu.init}/${coddocumento}`, 
      configuracion
    );
  }

}
