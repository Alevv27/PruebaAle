import { Component, Inject, OnInit } from "@angular/core";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";
import { ToastService } from "app/shared/services/toast-service";
import { LoggerService } from "app/services/softnet/logger.service";
import { FirmaLoggedService } from "app/services/softnet/firma-logged.service";

@Component({
    templateUrl: './rechazar-loged-popup.component.html',
    styleUrls: ['./rechazar-loged-popup.component.css']
})
export class RechazarLoginComponent implements OnInit {
    motivo: string
    
    constructor(
        private firmaLoggedService: FirmaLoggedService,
        private loaderService: AppLoaderService,
        private toastService: ToastService,
        private log: LoggerService,
        @Inject(MAT_DIALOG_DATA) private data: any,
        public dialogRef: MatDialogRef<RechazarLoginComponent>,
    ) {}

    ngOnInit() {}

    continuar() {
        this.loaderService.open();
        this.firmaLoggedService.rechazarNotificacionLogin(this.data?.cn, this.motivo).subscribe(r => {
            if (r.estado) {
                this.toastService.showSuccess(r.mensaje)
                this.dialogRef.close(true);
            } else {
                this.toastService.showError(r.mensaje)
            }

            this.loaderService.close();
        }, err => {
            this.toastService.showError('Error de conexion')
            this.loaderService.close();
        })
    }

}