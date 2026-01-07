import { Component, OnInit, Inject } from "@angular/core";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { NotificacionService } from "app/services/softnet/notificacion.service";
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";
import { environment } from "environments/environment";
import {language} from "app/shared/language/language.properties"
import { TranslateService } from '@ngx-translate/core';
import { LocalStoreService } from 'app/shared/services/local-store.service';

@Component({
  selector: 'app-ver-documento-popup',
  templateUrl: './ver-documento-popup.component.html',
  styleUrls: ['./ver-documento-popup.component.css']
})
export class VerDocumentoPopupComponent implements OnInit {
  url: any;
  urlSafe: SafeResourceUrl;
  title: string;
  languages = language
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any, 
    private sanitizer: DomSanitizer,
    private localStorageService: LocalStoreService,
    public dialogRef: MatDialogRef<VerDocumentoPopupComponent>,
    public translate: TranslateService,
    private localStorage: LocalStoreService
  ) {
    let idioma: string = localStorage.getItem('idioma');
    this.translate.use(idioma);
   }

  ngOnInit(): void {
    this.verDetalle();
  }

  verDetalle() {
    if(this.data.payload.codigoNotificacion) {
      this.title = this.data.fileName || this.data.payload.archivoPrincipal;
      let codUsuario : number = this.localStorageService.getItem("codigoUsuario");
      
      this.urlSafe = this.sanitizer
        .bypassSecurityTrustResourceUrl(`${environment.api.url}file/${this.title}?codNotificacion=${this.data.payload.codigoNotificacion}&codUsuario=${codUsuario}&descargar=false&ml=${this.data.marcarLectura || false}`);
    } else {
      this.title = this.data.payload.archivoPrincipal;
      this.urlSafe = this.sanitizer
        .bypassSecurityTrustResourceUrl(window.URL.createObjectURL(this.data.documento.body));
    }
  }

  close() {
    this.dialogRef.close(false)
  }

}
