import { Injectable } from "@angular/core";
import { environment } from "environments/environment";

@Injectable({
    providedIn: 'root',
})
export class LoggerService {

    constructor() {}

    info(msg) {
        console.log(msg);
    }

    debug(...msg) {
        if(!environment.production) {
            if(msg?.length == 1) console.dir(`DEBUG: ${msg[0]}`);
            else console.log(`DEBUG: ${msg}`);
        }
    }

    debugTable(obj) {
        if(!environment.production) console.table(obj);
    }

    debugDir(obj) {
        if(!environment.production) console.dir(obj);
    }

    error(...msg) {
        if(!environment.production) console.error(msg);
    }

}