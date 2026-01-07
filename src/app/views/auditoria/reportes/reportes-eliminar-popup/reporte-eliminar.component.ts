import { Component, Inject, OnInit } from "@angular/core";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { ReporteService } from "app/services/softnet/reporte.service";
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";
import { ToastService } from "app/shared/services/toast-service";

@Component({
    selector: 'reporte-eliminar',
    templateUrl: './reporte-eliminar.component.html',
})
export class ReporteEliminarComponent implements OnInit {
    motivo: string;
    nroCaracteresRestantes: number;

    constructor(
        @Inject(MAT_DIALOG_DATA) private data: any,
        private dialogRef: MatDialogRef<ReporteEliminarComponent>,
        private loader: AppLoaderService,
        private toastService: ToastService,
        private reporteService: ReporteService
    ) { }

    ngOnInit() {
        this.motivo = "";
        this.nroCaracteresRestantes = 300;
    }

    eliminar() {
        this.loader.open();
        this.reporteService.eliminar(this.data.codigoNotificacion, this.motivo || "").subscribe(
            response => {
                this.loader.close();
                if (response.estado) {
                    this.toastService.showSuccess(response.mensaje, 'Éxito');
                    this.close(true);
                } else {
                    this.toastService.showError(response.mensaje, 'Error');
                }
            },
            err => {
                this.loader.close();
                console.error('Error: ', err);
                this.toastService.showError('Error de conexión', 'Error');
            }
        )
    }

    close(response) {
        this.dialogRef.close(response);
    }
}