import { CanActivate, Router } from "@angular/router";
import { Injectable, OnInit } from "@angular/core";
import { LocalStoreService } from "../services/local-store.service";

@Injectable({
    providedIn: 'root'
})
export class Validador implements CanActivate {
    constructor(
        private router: Router,
        private localStorage: LocalStoreService,
    ) {}

    isPermitido(perfilesPermitidos: string[]) {
        let perfiles : any[] = this.localStorage.getItem('perfiles');

        if(!perfiles) {
            this.router.navigate(['']);
            return false;
        }

        if(perfiles != null) {
            for(let perfil of perfiles) {
                for(let perfilPermitido of perfilesPermitidos) {
                    if(perfil.nombrePerfil == perfilPermitido)
                        return true;
                }
            }
        }

        this.router.navigate(['/nopermitido']);

        return false;
    }

    canActivate() {
        let perfiles : any[] = this.localStorage.getItem('perfiles');

        if(!perfiles) {
            this.router.navigate(['']);
            return false;
        }

        return true;
    }
}

@Injectable({
    providedIn: 'root'
})
export class ConfigurationGuard implements CanActivate {
    
    constructor() {}

    canActivate() {
        return true;
    }
}

@Injectable({
    providedIn: 'root'
})
export class GestionDocumentoGuard implements CanActivate {
    
    constructor(
        private validador: Validador
    ) {}

    canActivate() {
        let perfilesPermitidos : string[] = ['ROLE_SUPER', 'ROLE_MANAGER'];
        return this.validador.isPermitido(perfilesPermitidos);
    }
}

@Injectable({
    providedIn: 'root'
})
export class ProcesosGuard implements CanActivate {
    
    constructor(
        private validador: Validador
    ) {}

    canActivate() {
        let perfilesPermitidos = ['ROLE_SIGNNER', 'ROLE_APPROVER', 'ROLE_USER', 'ROLE_SUPER'];
        return this.validador.isPermitido(perfilesPermitidos);
    }
}

@Injectable({
    providedIn: 'root'
})
export class ProcesosNoFirmadosGuard implements CanActivate {
    
    constructor(
        private validador: Validador
    ) {}

    /*
    FIRMANTE              -> ROLE_SIGNNER
    VERIFICADOR           -> ROLE_APPROVER
    INFORMADO             -> ROLE_USER
    ADMINISTRADOR         -> ROLE_ADMIN
    GESTOR DE DOCUMENTOS  -> ROLE_MANAGER
    SUPER ADMIN           -> ROLE_SUPER
    ROLE_REPORT           -> CONSULTOR DE REPORTES
    */

    canActivate() {
        let perfilesPermitidos = ['ROLE_SIGNNER', 'ROLE_APPROVER', 'ROLE_SUPER'];
        return this.validador.isPermitido(perfilesPermitidos);
    }
}

@Injectable({
    providedIn: 'root'
})
export class AdministracionGuard implements CanActivate {
    
    constructor(
        private validador: Validador
    ) {}

    canActivate() {
        let perfilesPermitidos = ['ROLE_SUPER', 'ROLE_ADMIN'];
        return this.validador.isPermitido(perfilesPermitidos);
    }
}

@Injectable({
    providedIn: 'root'
})
export class AuditoriaGuard implements CanActivate {
    
    constructor(
        private validador: Validador,
    ) {}

    canActivate() {
        let perfilesPermitidos = ['ROLE_SUPER', 'ROLE_ADMIN', 'ROLE_MANAGER', 'ROLE_REPORT'];
        return this.validador.isPermitido(perfilesPermitidos);
    }
}

@Injectable({
    providedIn: 'root'
})
export class SistemaGuard implements CanActivate {
    
    constructor(
        private validador: Validador
    ) {}

    canActivate() {
        let perfilesPermitidos = ['ROLE_SUPER'];
        return this.validador.isPermitido(perfilesPermitidos);
    }
}
