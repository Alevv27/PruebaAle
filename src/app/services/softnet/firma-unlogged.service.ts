import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { environment } from '../../../environments/environment'

@Injectable({
    providedIn: 'root'
})
export class FirmaUnloggedService {
    constructor(
        private http: HttpClient,
    ) {}

    obtenerEstado(encriptado: string) : Observable<any> {
        return this.http.get(`${environment.api.url}${environment.api.rutas.firmaUnlogged.init}/state?encrypt=${encriptado}`);
    }

    obtenerDocumento(encriptado: string, codDocumentoEncriptado) : Observable<any> {
        return this.http.get(`${environment.api.url}${environment.api.rutas.firmaUnlogged.init}/document?encrypt=${encriptado}&cd=${codDocumentoEncriptado}`)
    }

    obtenerConfiguracionFirma(encriptado: string) : Observable<any> {
        return this.http.get(`${environment.api.url}${environment.api.rutas.firmaUnlogged.init}/signatory/config?encrypt=${encriptado}`)
    }

    guardarConfiguracionImagenFirma(encriptado: string, body: any) : Observable<any> {
        return this.http.put(`${environment.api.url}${environment.api.rutas.firmaUnlogged.init}/signatory/config/img/content?encrypt=${encriptado}`, body)
    }

    guardarEstadoConfiguracionImagenFirma(encriptado: string, enable: boolean) : Observable<any> {
        return this.http.put(`${environment.api.url}${environment.api.rutas.firmaUnlogged.init}/signatory/config/img/state?encrypt=${encriptado}&e=${!!enable}`, null)
    }

    obtenerCertificadoInfo(encriptado: string) : Observable<any> {
        return this.http.get(`${environment.api.url}${environment.api.rutas.firmaUnlogged.init}/cert/info?encrypt=${encriptado}`)
    }

    firmarDocumentosSinLogin(body: any) : Observable<any> {
        return this.http.post(`${environment.api.url}${environment.api.rutas.firmaUnlogged.init}/firmaDocumentos`, body)
    }

    firmarDocumentosSinLoginUrl(body: any) : Observable<any> {
        return this.http.post(`${environment.api.url}${environment.api.rutas.firmaUnlogged.init}/firmaDocumentosConConfiguracion`, body)
    }

    rechazarNotificacionSinLogin(encrypt: string, motivo: string) : Observable<any> {
        return this.http.put(`${environment.api.url}${environment.api.rutas.firmaUnlogged.init}/sign/refuse?encrypt=${encrypt}&m=${motivo || ''}`, null)
    }

    getFirmaUsuarioByCodigoNotificacionUrl(encriptado: string){
        return this.http.get<any>(
            `${environment.api.url}${environment.api.rutas.firmaUnlogged.init}/obtenerFirmaUsuariosNotificacionUrl?encrypt=${encriptado}`);
    }

    descargarDocumentoSinLogin(encrypt: string, encryptedDocumentCode: string) : Observable<any> {
        return this.http.get(`${environment.api.url}${environment.api.rutas.firmaUnlogged.init}/document/download?encrypt=${encrypt}&c=${encryptedDocumentCode}`)
    }

    getComentarios(encrypt: string) : Observable<any> {
        return this.http.get(`${environment.api.url}${environment.api.rutas.firmaUnlogged.init}/comments?encrypt=${encrypt}`)
    }
    
    aprobarDocumentosSinLoginSinConfiguracion(body: any) : Observable<any> {
        return this.http.post(`${environment.api.url}${environment.api.rutas.firmaUnlogged.init}/aprobarDocumentos/sinConfiguracion`, body)
    }

    aprobarDocumentosSinLoginConConfiguracion(body: any) : Observable<any> {
        return this.http.post(`${environment.api.url}${environment.api.rutas.firmaUnlogged.init}/aprobarDocumentos/conConfiguracion`, body)
    }

    downloadZip(encrypt: string) :  Observable<any>{
        let headers = new HttpHeaders({ 'Content-Type': 'application/JSON' });
        return this.http.get(
          `${environment.api.url}${environment.api.rutas.firmaUnlogged.init}/document/downloadZip?encrypt=${encrypt}`,
          { headers: headers, responseType: 'blob' as 'json', observe: 'response' as 'body' }
        );
      }

    obtenerParametros() : Observable<any> {
        return this.http.get(`${environment.api.url}${environment.api.rutas.firmaUnlogged.init}/parametros`)
    }

    preFirmaCliente(body: any) : Observable<any> {
        return this.http.post(`${environment.api.url}${environment.api.rutas.firmaUnlogged.init}/preFirma`, body)
    }

    postFirmaCliente(body: any) : Observable<any> {
        return this.http.post(`${environment.api.url}${environment.api.rutas.firmaUnlogged.init}/postFirma`, body)
    }
}