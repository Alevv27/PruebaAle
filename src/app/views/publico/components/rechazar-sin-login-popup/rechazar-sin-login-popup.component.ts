import { Component, Inject, OnInit } from "@angular/core";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { FirmaUnloggedService } from "app/services/softnet/firma-unlogged.service";
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";
import { ToastService } from "app/shared/services/toast-service";

@Component({
    templateUrl: './rechazar-sin-login-popup.component.html',
    styleUrls: ['./rechazar-sin-login-popup.component.css']
})
export class RechazarSinLoginComponent implements OnInit {
    motivo: string
    
    constructor(
        private firmaUnloggedService: FirmaUnloggedService,
        private loaderService: AppLoaderService,
        private toastService: ToastService,
        @Inject(MAT_DIALOG_DATA) private data: any,
        public dialogRef: MatDialogRef<RechazarSinLoginComponent>,
    ) {}

    ngOnInit() {}

    continuar() {
        this.loaderService.open();

        this.firmaUnloggedService.rechazarNotificacionSinLogin(this.data?.encriptado, this.motivo).subscribe(r => {
            if (r.estado) {
                this.toastService.showSuccess(r.mensaje)
                this.dialogRef.close(true);
            } else {
                this.toastService.showError(r.mensaje)
            }

            this.loaderService.close();
        }, () => {
            this.toastService.showError('Error de conexion')
            this.loaderService.close();
        })
    }
}

