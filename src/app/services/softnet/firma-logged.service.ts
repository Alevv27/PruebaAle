import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { environment } from '../../../environments/environment'

@Injectable({
    providedIn: 'root'
})
export class FirmaLoggedService {
    constructor(private http: HttpClient) {}

    obtenerEstado(codigoNotif: number) : Observable<any> {
        return this.http.get(`${environment.api.url}${environment.api.rutas.firmaLogged.init}/state?cn=${codigoNotif}`);
    }

    obtenerDocumento(codigoNotif: number, codigoDoc: number, marcarLectura?) : Observable<any> {
        return this.http.get(`${environment.api.url}${environment.api.rutas.firmaLogged.init}/document?cn=${codigoNotif}&cd=${codigoDoc}&ml=${!!marcarLectura}`)
    }

    descargarDocumento(codigoNotif: number, codigoDoc: number) : Observable<any> {
        return this.http.get(`${environment.api.url}${environment.api.rutas.firmaLogged.init}/login/document/download?cn=${codigoNotif}&cd=${codigoDoc}`)
    }

    obtenerCertificadoInfo(encriptado: string) : Observable<any> {
        return this.http.get(`${environment.api.url}${environment.api.rutas.firmaLogged.init}/cert/info?cn=${encriptado}`)
    }

    firmarDocumentosLoggin(body: any) : Observable<any> {
        return this.http.post(`${environment.api.url}${environment.api.rutas.firmaLogged.init}/firmarDocumentosFCL`, body)
    }

    rechazarNotificacionLogin(encrypt: string, motivo: string) : Observable<any> {
        return this.http.put(`${environment.api.url}${environment.api.rutas.firmaLogged.init}/sign/refuse?cn=${encrypt}&m=${motivo || ''}`, null)
    }

    aprobarDocumentosLogin(body: any) : Observable<any> {
        return this.http.post(`${environment.api.url}${environment.api.rutas.firmaLogged.init}/aprobarDocumentosFCL`, body)
    }

    getFirmaUsuarioByCodigoNotificacion(codigoNotif: number) : Observable<any> {
        return this.http.get(`${environment.api.url}${environment.api.rutas.firmaLogged.init}/obtenerFirmaUsuariosNotificacion?cn=${codigoNotif}`);
    }
    obtenerParametros() : Observable<any> {
        return this.http.get(`${environment.api.url}${environment.api.rutas.firmaLogged.init}/parametros`)
    }

    preFirmaCliente(body: any) : Observable<any> {
        return this.http.post(`${environment.api.url}${environment.api.rutas.firmaLogged.init}/preFirma`, body)
    }

    postFirmaCliente(body: any) : Observable<any> {
        return this.http.post(`${environment.api.url}${environment.api.rutas.firmaLogged.init}/postFirma`, body)
    }
}