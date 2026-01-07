import { AfterViewInit, Component, ElementRef, Inject, OnInit, ViewChild } from "@angular/core";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { LoggerService } from "app/services/softnet/logger.service";
import { ToastService } from "app/shared/services/toast-service";

@Component({
    templateUrl: './firma-cliente-sin-login-popup.component.html',
})
export class FirmaClienteSinLoginComponent implements OnInit, AfterViewInit {

    urlSignnet: string;
    guardandoDocumentos: boolean;
    codFirma: string;

    cargandoURL: boolean = true;

    @ViewChild('postform')
    postForm: ElementRef;

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        private toastService: ToastService,
        private matDialogRef: MatDialogRef<FirmaClienteSinLoginComponent>,
        private log: LoggerService,
    ) {
        this.codFirma = this.data.codFirma;
        this.urlSignnet = this.data.urlSignnet;
    }

    ngOnInit(): void {
        let guardandoDocumentos = this.guardandoDocumentos;
        let toastService = this.toastService;
        let matDialogRef = this.matDialogRef;
        let log = this.log;

        window.addEventListener('message', function (ev) {
            guardandoDocumentos = true;
            log.debug('data: ', ev.data);
            let message: any = JSON.parse(ev.data);
            log.debug('message: ', message)
            if (message) {
                if(message.resultado == 0) {
                    toastService.showSuccess(message.estado);
                    matDialogRef.close(true);
                } else if(message.resultado == 1) {
                    toastService.showError(message.estado);
                    matDialogRef.close(false);
                } else {
                    toastService.showError(message);
                    matDialogRef.close(false);
                }
            }
        }, { once: true });
    }

    ngAfterViewInit(): void {
        this.guardandoDocumentos = false;
        this.postForm.nativeElement.submit();
        
        console.log('ngAfterViewInit')
    }

}