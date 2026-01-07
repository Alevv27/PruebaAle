import { Component, OnInit } from "@angular/core";
import { MatDialogRef } from "@angular/material/dialog";
import { CertificadoService } from "app/services/softnet/certificado.service";
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";
import { ToastService } from "app/shared/services/toast-service";

@Component({
    templateUrl: './enrola-popup.component.html',
})
export class EnrolaPopup implements OnInit {
    solicitarEnrolamientoBloqueado : boolean

    constructor(
        private matDialogRef : MatDialogRef<EnrolaPopup>,
        private certificadoService : CertificadoService,
        private toastService : ToastService,
        private loaderService: AppLoaderService,
    ) {}

    ngOnInit() {}

    solicitarEnrolamiento() {
        if(this.solicitarEnrolamientoBloqueado) return;

        this.solicitarEnrolamientoBloqueado = true;
        this.loaderService.open()

        this.certificadoService.solicitarEnrolamiento()
            .subscribe(
                response => {
                    this.solicitarEnrolamientoBloqueado = false;
                    this.loaderService.close()

                    if(response.estado) {
                        this.toastService.showSuccess(response.mensaje, "Éxito");
                    } else {
                        this.toastService.showError(response.mensaje, "Error");
                    }
                }, err =>{
                    this.solicitarEnrolamientoBloqueado = false;
                    this.loaderService.close()
                    
                    console.error("Error: ", err);
                    this.toastService.showError("Error de conexión", "Error");
                }
            )
    }

    close() {
        this.matDialogRef.close();
    }
}