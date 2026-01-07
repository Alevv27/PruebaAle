import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class SignnetService {
    
    constructor(
        private http: HttpClient
    ) {}

    firmaCliente(url: string, body: any) : Observable<any> {
        //let headers : HttpHeaders = new HttpHeaders();
        //headers.append('Content-Type', 'multipart/form-data');

        return this.http.post(url, null, {/*headers: headers, */responseType: 'text/html' as 'text', withCredentials: true});
    }
}