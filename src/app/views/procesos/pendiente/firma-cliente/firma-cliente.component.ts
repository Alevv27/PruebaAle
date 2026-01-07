import { AfterViewInit, Component, ElementRef, Inject, Input, OnInit, ViewChild } from "@angular/core";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { NotificacionService } from "app/services/softnet/notificacion.service";
import { PortalFirmaService } from "app/services/softnet/portal-firma.service";
import { ToastService } from "app/shared/services/toast-service";

@Component({
    templateUrl: './firma-cliente.component.html',
})
export class FirmaClientePopup implements OnInit, AfterViewInit {
    urlSignnet: any;
    microServicios: any;

    firmInfo: any;

    titulo: string;
    temporal: string;

    @ViewChild('postform')
    postForm: ElementRef;

    guardandoDocumentos: boolean;

    constructor(
        @Inject(MAT_DIALOG_DATA) private data: any,
        private dialogRef: MatDialogRef<FirmaClientePopup>,
        private portalFirmaService: PortalFirmaService,
        private notificacionService: NotificacionService,
        private toastService: ToastService,
    ) {
        this.urlSignnet = this.data.urlSignnet;
        this.microServicios = this.data.microServicios;
        this.firmInfo = this.data.firmInfo;
        if (this.data.portalFirma) {
            this.titulo = this.data.titulo;
            this.temporal = this.data.temporal;
        }
    }

    ngOnInit() {
        let requestBody: any = this.firmInfo;
        if (this.data.portalFirma) {
            requestBody.titulo = this.titulo;
            requestBody.temporal = this.temporal;
        }

        let serviceRef = this.data.portalFirma ? this.portalFirmaService : this.notificacionService;
        let toastService = this.toastService;

        let dialogRef = this.dialogRef;
        let guardandoDocumentos = this.guardandoDocumentos;

        window.addEventListener('message', function (ev) {
            guardandoDocumentos = true;
            let message: any = JSON.parse(ev.data);
            if (message) {
                serviceRef.postFirma(requestBody, message.resultado).subscribe(
                    response => {
                        if (response.estado)
                            toastService.showSuccess(message.estado, 'Éxito');
                        else
                            toastService.showError(message.estado, 'Error');

                        dialogRef.close(response.estado);
                    }, err => {
                        toastService.showError('Error de conexión', 'Error');
                        dialogRef.close(false);
                    }
                )
            }
        }, { once: true });

    }

    doPostFirma(data) {
        let requestBody: any = this.firmInfo;
        requestBody.titulo = this.titulo;

        this.portalFirmaService.postFirma(requestBody, data.resultado).subscribe(
            response => {
                if (response.estado)
                    this.toastService.showSuccess(data.estado, 'Éxito');
                else
                    this.toastService.showError(data.estado, 'Error');

                this.dialogRef.close(response.estado);
            }, err => {
                this.toastService.showError('Error de conexión', 'Error');
                this.dialogRef.close(false);
            }
        )
    }

    ngAfterViewInit() {
        this.postForm.nativeElement.submit();
    }
}