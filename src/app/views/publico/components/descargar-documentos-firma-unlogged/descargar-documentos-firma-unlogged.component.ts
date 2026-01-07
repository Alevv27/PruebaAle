import { Component, OnInit, Input } from "@angular/core";
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";
import { ToastService } from "app/shared/services/toast-service";
import { FirmaUnloggedService } from "app/services/softnet/firma-unlogged.service";
import { DownloadUtil } from 'app/shared/util/download-util';
import { language } from "app/shared/language/language.properties";

@Component({
    selector: 'descargar-documentos-firma-unlogged',
    templateUrl: './descargar-documentos-firma-unlogged.component.html',
    styleUrls: ['./descargar-documentos-firma-unlogged.component.css']
})

export class DescargarDocumentosFirmaUnloggedComponent implements OnInit {
    
    @Input()
    documents: any[]
    @Input()
    encriptado: string;

    languages = language;

    constructor(
        private firmaUnloggedService: FirmaUnloggedService,
        private toastService: ToastService,
        private loaderService: AppLoaderService,
    ) {}

    ngOnInit() {
    }
        
    descargarDocumento(document) {
        this.loaderService.open();

        this.firmaUnloggedService.descargarDocumentoSinLogin(this.encriptado, document?.codEncriptado).subscribe(r => {
            if(r.estado) {
                DownloadUtil.downloadAnyFileBase64(r.content, document.nombre_documento);
            } else {
                this.toastService.showError(r.mensaje)
            }

            this.loaderService.close();
        }, err => {
            this.toastService.showError('Error de conexión')
            this.loaderService.close();
        })
    }

    descargarDocumentosZip() {
        this.loaderService.open();
        this.firmaUnloggedService.downloadZip(this.encriptado)
          .subscribe(p => {
            DownloadUtil.downloadFile(
              p.body,
              DownloadUtil.getTime() + "_Documentos",
              DownloadUtil.ZIP_EXTENSION
            );
    
            this.loaderService.close();
          });
    }
}