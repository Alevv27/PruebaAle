import { ErrorHandler, Injectable, Injector, ApplicationRef, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';

import { JwtAuthService } from "../services/auth/jwt-auth.service";
import { LocalStoreService } from './local-store.service';

@Injectable()
export class ErrorHandlerService extends ErrorHandler {

    errorCount = 0;
    JWT_TOKEN = "JWT_TOKEN";
    APP_USER = "EGRET_USER";
    constructor(protected injector: Injector,   private ls: LocalStoreService,) {
        super();
    }
    // https://github.com/angular/angular/issues/17010
    handleError(error: any) {
        const chunkFailedMessage = /Loading chunk [\d]+ failed/;

        if (chunkFailedMessage.test(error.message)) {
            window.location.reload();
            return;
        }

        let increment = 5;
        let max = 50;
        if(error.ok==false && error.status==401){
            if(error.error.error=="invalid_token"){
              //  this.router.navigateByUrl("/login");
              //  this.router.navigate(['SigninComponent']);
              //
              this.ls.setItem(this.JWT_TOKEN, null);
              this.ls.setItem(this.APP_USER, null);
              window.location.href = ''
              //this.jwtAuthService.signout()
                //console.log('error handle',error.error.error)
            }
       
        }

        // Prevents change detection
        let debugCtx = error['ngDebugContext'];
        let changeDetectorRef = debugCtx && debugCtx.injector.get(ChangeDetectorRef);
        if (changeDetectorRef) changeDetectorRef.detach();

        this.errorCount = this.errorCount + 1;
        if (this.errorCount % increment === 0) {
            /*
            console.log(' ');
            console.log(`errorHandler() was called ${this.errorCount} times.`);
            console.log(' ');
            */
            super.handleError(error);

            if (this.errorCount === max) {
                /*
                console.log(' ');
                console.log(`Preventing recursive error after ${this.errorCount} recursive errors.`);
                console.log(' ');
                */
                let appRef = this.injector.get(ApplicationRef);
                appRef.tick();
            }
        }
        else if (this.errorCount === 1) {
            super.handleError(error);
        }
    }
}
