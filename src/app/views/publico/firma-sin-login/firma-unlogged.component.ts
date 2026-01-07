import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { LoggerService } from 'app/services/softnet/logger.service';
import { FirmaUnloggedService } from 'app/services/softnet/firma-unlogged.service';

export const FACTOR_VISOR_PDF = 0.8305439330543933;

@Component({
    selector: 'firma-unlogged',
    templateUrl: './firma-unlogged.component.html',
    styleUrls: ['./firma-unlogged.component.css', './firma-unlogged.component.scss']
})
export class FirmaUnloggedComponent implements OnInit {
    documents: any[]

    cargando: boolean;
    mensajeCarga: string;

    error: boolean
    mensajeError: string;

    test: boolean;

    notificacion: any;
    usuario: any;

    encriptado: string;

    firmados: boolean;
    rechazado: boolean;

    configFirma: boolean;
    showChild: boolean;

    constructor(
        private firmaUnloggedService: FirmaUnloggedService,
        private router: Router,
        private activatedRoute: ActivatedRoute,
        private log: LoggerService,
    ) {}

    ngOnInit() {
        this.evaluarURL();
    }

    private evaluarURL() {
        this.log.debug(`Evaluando URL: ${this.router.url}...`)
        
        this.cargando = true;
        this.mensajeCarga = 'Evaluando URL...';
        this.activatedRoute.queryParams.subscribe(params => {
            this.encriptado = params['p'];
            this.log.debug(`Parms: ${this.encriptado}`)
            this.firmaUnloggedService.obtenerEstado(params['p']).subscribe(r => {
                if(r.estado) {
                    this.notificacion = r.notificacion
                    this.usuario = r.usuario
                    this.documents = r.documentos
                    this.documents.map(d => {
                        d.collapsed = true;
                        d.firmas = []
                    })
                    this.configFirma = r.firmaConfig;
                    this.showChild = true;
                } else {
                    this.error = true;
                    this.mensajeError = r.mensaje
                }

                this.cargando = false;
            }, err => {
                if(this.test) {

                }

                this.cargando = false;
                this.error = true;
                this.mensajeError = 'Hubo un error al evaluar la URL';
            })
        })
    }
 
    procesarResultado(event) {
        this.log.debug(`Recibiendo resultado de la firma: ${event}`)
        this.log.debugTable(event);
        if(event.firmado) {
            this.showChild = false;
            this.firmados = true;
        } else if(event.rechazado) {
            this.showChild = false;
            this.rechazado = true;
        }

        if(event.rechazado) {
            this.showChild = false;
            this.rechazado = true;
        }
    }

}