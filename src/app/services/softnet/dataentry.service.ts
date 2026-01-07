import { Injectable } from "@angular/core";
import { HttpClient, HttpResponse, HttpHeaders } from "@angular/common/http";
import { environment } from "../../../environments/environment";
@Injectable({
  providedIn: 'root'
})
export class DataentryService {
  constructor(public xsHttpApiService: HttpClient) {}

  listar(proveedor) {
    return this.xsHttpApiService.get<any>(
      `${environment.api.url}${environment.api.rutas.dataEntry.init}/listaEmpresa?isProvider=`+proveedor);
  }

  listaUsuarioEmpresa(param:any) {
    //console.log(' param lista',param)
    return this.xsHttpApiService.get<any>(
      `${environment.api.url}${environment.api.rutas.dataEntry.init}/listarUsuarioEmpresa?search=` +
      param.texto +
      `&pages=` +
      param.page+`&codigoEmpresa=`+param.codigoEmpresa);
  }

  listarUsuarioEmpresaPaginado(param : any) {
    return this.xsHttpApiService.get<any>(
      `${environment.api.url}${environment.api.rutas.dataEntry.init}/listarUsuarioEmpresaPaginado?search=` +
      param.texto +
      `&pages=` +
      param.page+`&codigoEmpresa=`+param.codigoEmpresa
    )
  }
}
