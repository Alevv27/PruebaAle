import { Injectable } from "@angular/core";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { environment } from "../../../environments/environment";
import { Observable } from "rxjs";

@Injectable({
  providedIn: "root",
})
export class NotificacionService {
  constructor(public xsHttpApiService: HttpClient) {}

  listar(page, texto, param, firmados, size?) {
    let url : string = `${environment.api.url}${environment.api.rutas.notificacion.init}?search=` + texto +
    `&pages=` + page;

    if(firmados != null) url += '&firmados=' + firmados;
    if(size) url += '&size=' + size;

    return this.xsHttpApiService.post<any>(
      url,
      param
    );
  }

  verDetalle(codNotificacion, marcarRecepcion?) {
    return this.xsHttpApiService.get<any>(
      `${environment.api.url}${environment.api.rutas.reporte.init}/detalles/${codNotificacion}?mr=${marcarRecepcion || false}`
    );
  }

  verDetalleFechas(codNotificacion,codigoEmpresa) {
    return this.xsHttpApiService.get<any>(
      `${environment.api.url}${environment.api.rutas.notificacion.init}/verDetalle/${codNotificacion}?codigoEmpresa=`+codigoEmpresa
    );
    
  }

  verDocumento(notificacion):  Observable<any>{
    let headers = new HttpHeaders({ 'Content-Type': 'application/JSON' });
    return this.xsHttpApiService.post(
      `${environment.api.url}${environment.api.rutas.file.init}/verNotificacion`,notificacion,
      { headers: headers, responseType: 'blob' as 'json', observe: 'response' as 'body' }
    );
  }

  descargarFile(documento):  Observable<any>{
    let headers = new HttpHeaders({ 'Content-Type': 'application/JSON' });
    return this.xsHttpApiService.post(
      `${environment.api.url}${environment.api.rutas.file.init}/descargarFile`,documento,
      { headers: headers, responseType: 'blob' as 'json', observe: 'response' as 'body' }
    );
  }

  obtenerArchivoBase64(documento, marcarLectura?) : Observable<any> {
    return this.xsHttpApiService.post(
      `${environment.api.url}${environment.api.rutas.file.init}/obtenerArchivoBase64?ml=${!!marcarLectura}`, documento
    );
  }

  descargar(codNotificacion,estado):  Observable<any>{
    let headers = new HttpHeaders({ 'Content-Type': 'application/JSON' });
    return this.xsHttpApiService.get(
      `${environment.api.url}${environment.api.rutas.file.init}/${codNotificacion}?descargar=`+estado,
      { headers: headers, responseType: 'blob' as 'json', observe: 'response' as 'body' }
    );
  }

  firmaToken(param) {
    return this.xsHttpApiService.post<any>(
      `${environment.api.url}${environment.api.rutas.notificacion.init}/firmaToken`,
      param
    );
  }

  firmaTokenVisor(codigoNotificacion : number, codigoDocumento: number, pin: string, tipoAutenticacion: number, body) : Observable<any> {
    return this.xsHttpApiService.post<any>(
      `${environment.api.url}${environment.api.rutas.notificacion.init}/firmaTokenVisor?cn=${codigoNotificacion}&cd=${codigoDocumento}&p=${pin}&ta=${tipoAutenticacion}`,
      body
    )
  }

  aprobar(param) : Observable<any> {
    return this.xsHttpApiService.post<any>(
      `${environment.api.url}${environment.api.rutas.notificacion.init}/aprobar`,
      param
    ); 
  }

  getMicroservicio(param) {
    return this.xsHttpApiService.post<any>(
      `${environment.api.url}${environment.api.rutas.notificacion.init}/obtenerMicroservicio`,
      param
    );
  }

  registrar(notificacionParam) {
    return this.xsHttpApiService.post<any>(
      `${environment.api.url}${environment.api.rutas.notificacion.init}/registrar`, 
      notificacionParam
    );
  }

  pushDocumento(parame: any) {
    return this.xsHttpApiService.get<any>(
      `${environment.api.url}${environment.api.rutas.parametro.init}`
    );
  }
///142?motivo=rechazarPorqueEsUnaPrueba
  rechazar(codigoNotificacion,texto) {
    return this.xsHttpApiService.delete<any>(
      `${environment.api.url}${environment.api.rutas.notificacion.init}/`+codigoNotificacion+`?motivo=`+texto
    );
  }

  listarEmpresas() {
    return this.xsHttpApiService.get<any>(
      `${environment.api.url}${environment.api.rutas.notificacion.init}/listarEmpresaAsociada`
    );
  }

  listarDocumento() {
    return this.xsHttpApiService.get<any>(
      `${environment.api.url}${environment.api.rutas.file.init}/tipoDocumento`);
  }

  descargarTodos(param, marcarLectura? : boolean) :  Observable<any>{

    let headers = new HttpHeaders({ 'Content-Type': 'application/JSON' });
    return this.xsHttpApiService.post(
      `${environment.api.url}${environment.api.rutas.file.init}/descargarTodos?ml=${!!marcarLectura}`,param,
      { headers: headers, responseType: 'blob' as 'json', observe: 'response' as 'body' }
    );

  }


  descargarExcel(param, texto, firmados) : Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/JSON' });
    return this.xsHttpApiService.post(
      `${environment.api.url}${environment.api.rutas.file.init}/excel?search=`+texto
      +'&firmados='+firmados,param,
      { headers: headers, responseType: 'blob' as 'json', observe: 'response' as 'body' }
    );

  }

  descargarCSV(param, texto, firmados) : Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/JSON' });
    return this.xsHttpApiService.post(
      `${environment.api.url}${environment.api.rutas.file.init}/csv?search=`+texto
      +'&firmados='+firmados,param,
      { headers: headers, responseType: 'blob' as 'json', observe: 'response' as 'body' }
    );
  }

  descargaCargoElectronico(codigoNotificacion) :  Observable<any>{

    let headers = new HttpHeaders({ 'Content-Type': 'application/JSON' });
    return this.xsHttpApiService.get(
      `${environment.api.url}${environment.api.rutas.file.init}/cargoElectronico?codigoNotificacion=`+codigoNotificacion,
      { headers: headers, responseType: 'blob' as 'json', observe: 'response' as 'body' }
    );

  }

  oauthCertificadoServidor(param) {
    return this.xsHttpApiService.post<any>(
      `${environment.api.url}${environment.api.rutas.notificacion.init}/oauthCertificadoServidor`,param);
  }

  verDocumentoPrincipal(codigoNotificacion : number, descargar : boolean) {
    return this.xsHttpApiService.get<any>(
      `${environment.api.url}${environment.api.rutas.file.init}/` 
        + codigoNotificacion + '?descargar=' + descargar);
  }

  firmaCliente(body: any) {
    return this.xsHttpApiService.post<any>(`${environment.api.url}${environment.api.rutas.notificacion.init}/firmaCliente`, body);
  }

  postFirma(body: any, estado: number) {
    return this.xsHttpApiService.post<any>(`${environment.api.url}${environment.api.rutas.notificacion.init}/postFirma?resultado=${estado}`, body);
  }

  downloadDocument(codDocumento: number, marcarLectura? : boolean) : Observable<any> {
    return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.notificacion.init}/downloadDocument?cd=${codDocumento}&ml=${!!marcarLectura}`)
  }

  //pruebas
  obtenerMaxCaracterTituloDescripcion(){
    return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.notificacion.init}/getMaxCharTituloYDescripNuevoProceso`);
  }

  obtenerNotificacionRedireccion(codNotificacion: number, codEmpresa: number, estado: number) : Observable<any> {
    return this.xsHttpApiService.get<any>(`${environment.api.url}${environment.api.rutas.notificacion.init}/${codNotificacion}?ce=${codEmpresa}&e=${estado}`)
  }

  registrarFirmaDocumentoIntegrante(data) : Observable<any> {
    return this.xsHttpApiService.post(
      `${environment.api.url}${environment.api.rutas.firmaDocumentoIntegrante.init}`, data
    );
  }

  aprobacionMultipleDocumentos(body) : Observable<any> {
    return this.xsHttpApiService.post<any>(`${environment.api.url}${environment.api.rutas.notificacion.init}/aprobarMultipleDocumentos`, body)
  }
  
  firmaMultipleDocumentos(body) : Observable<any> {
    return this.xsHttpApiService.post<any>(`${environment.api.url}${environment.api.rutas.notificacion.init}/firmaMultipleDocumentos`, body)  
  }

  preFirmaClienteMultiple(body) : Observable<any> {
    return this.xsHttpApiService.post<any>(`${environment.api.url}${environment.api.rutas.notificacion.init}/firmaMultipleDocumentos/preFirma`, body)
  }

  postFirmaClienteMultiple(body) : Observable<any> {
    return this.xsHttpApiService.post<any>(`${environment.api.url}${environment.api.rutas.notificacion.init}/firmaMultipleDocumentos/postFirma`, body)
  }
  firmarYRellenarTemplate(body) : Observable<any> {
    return this.xsHttpApiService.post<any>(`${environment.api.url}${environment.api.rutas.notificacion.init}/rellenarYFirmarPlantilla`, body)  
  }

  preFirmaClienteMultiplePlantilla(body) : Observable<any> {
    return this.xsHttpApiService.post<any>(`${environment.api.url}${environment.api.rutas.notificacion.init}/rellenarYFirmarPlantilla/preFirma`, body)
  }

  postFirmaClienteMultiplePlantilla(body) : Observable<any> {
    return this.xsHttpApiService.post<any>(`${environment.api.url}${environment.api.rutas.notificacion.init}/rellenarYFirmarPlantilla/postFirma`, body)
  }

  aprobacionMultipleDocumentosTemplate(body) : Observable<any> {
    return this.xsHttpApiService.post<any>(`${environment.api.url}${environment.api.rutas.notificacion.init}/rellenarAprobarPlantilla`, body)
  }

  firmaMasivaAsincrona(body: any) : Observable<any> {
    return this.xsHttpApiService.post<any>(`${environment.api.url}${environment.api.rutas.notificacion.init}/firmaMasivaAsincrona`, body);
  }
   obtenerParametroFirmaDigital(): Observable<any> {
    return this.xsHttpApiService.get<any>(
      `${environment.api.url}${environment.api.rutas.parametro.init}/parametroFirmaDigital`
    );
  }
}
