import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { environment } from "environments/environment";
import { Observable } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class ValidarDocumentoService {
    constructor(
        private http: HttpClient,
    ) {}

    validar(request: any) : Observable<any> {
        return this.http.post(`${environment.api.url}${environment.api.rutas.validarDocumento.init}`, request);
    }

    obtenerParametros() : Observable<any> {
        return this.http.get(`${environment.api.url}${environment.api.rutas.validarDocumento.init}`);
    }
}