import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { environment } from "environments/environment";
import { Observable } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class OperacionesService {
    
    constructor(
        private http: HttpClient
    ) {}

    crearGrupo(requestBody) : Observable<any> {
        return this.http.post(`${environment.api.url}${environment.api.rutas.operaciones.url}crearGrupo`, requestBody)
    }
}