import { Injectable } from "@angular/core";
import {
  HttpEvent,
  HttpInterceptor,
  HttpHandler,
  HttpRequest,
  HttpErrorResponse,
  HttpClient
} from "@angular/common/http";
import { Observable, Subject, throwError } from "rxjs";
import { JwtAuthService } from "../services/auth/jwt-auth.service";
import { catchError } from "rxjs/operators";
import { LoggerService } from "app/services/softnet/logger.service";

@Injectable()
export class TokenInterceptor implements HttpInterceptor {

  constructor(
    private jwtAuth: JwtAuthService,
    private httpClient: HttpClient,
    private log: LoggerService,
  ) { }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    var token = this.jwtAuth.getJwtToken();
    
    this.log.debug('Interceptando petición...')
    this.log.debug(req)
    this.log.debug(req.url)
    this.log.debug(`Token: ${token}`)

    if(token && req.url?.search('/oauth/token') < 0) {
      var changedReq = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        },
      });

      return next.handle(changedReq).pipe(
        catchError(error => {
          if (error instanceof HttpErrorResponse) {
            let httpError: HttpErrorResponse = error;
            //console.error('Error: \nstatus: ' + httpError.status + '\nmessage: ' + httpError.message);

            if (httpError.status == 401) {
              //console.error('Es necesario refrescar el token!');

              let observableRequest : Subject<any> = new Subject<any>();

              this.jwtAuth.refreshToken().subscribe(
                response => {
                  if (response) {
                    observableRequest.next('Se refrescó el token');

                    this.httpClient.request(req).subscribe(
                      response => {
                        observableRequest.next(response)
                      },
                      err => {
                        observableRequest.error(err)
                      }
                    )

                  } else {
                    observableRequest.error('No se pudo actualizar el token');
                  }
                }, err => {
                  observableRequest.error(err);
                }
              )

              return observableRequest;

            }
          }

          return throwError(error);
        })
      );
    }

    return next.handle(req);
  }
}
