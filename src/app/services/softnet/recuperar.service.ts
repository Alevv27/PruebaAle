import { OnInit, Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { environment } from "environments/environment";

@Injectable({
    providedIn: 'root'
})
export class RecuperarService {
    
    constructor(
        private httpClient: HttpClient
    ) {}
    
    // ?username=`+username+`&email=`+email
    recuperar(username : string, email : string, recaptchaResponse : string) {
        return this.httpClient.get(`${environment.api.url}${environment.api.rutas.recuperar.init}?username=`+username+`&email=`+email+`&recaptchaResponse=`+recaptchaResponse);
    }
    
    recuperarPost(username : string, email : string, recaptchaResponse : string) {
        return this.httpClient.post(`${environment.api.url}${environment.api.rutas.recuperar.init}/recuperarClavePost`, 
            {
                username: username, 
                email: email,
                recaptchaResponse: recaptchaResponse
            });
    }
    
    cambiarClave(operacion : string, nuevaClave : string) {
        return this.httpClient.put(`${environment.api.url}${environment.api.rutas.recuperar.init}/cambiarClave`, 
        {
            operacion: operacion, 
            nuevaClave: nuevaClave
        });
    }
}