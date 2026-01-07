import { Component, OnInit, Inject } from "@angular/core"
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { EmpresaProveedorPopupComponent } from "../empresa-proveedor-popup/empresa-proveedor-popup.component";
import {language} from "app/shared/language/language.properties"
import { TranslateService } from '@ngx-translate/core';
import { LocalStoreService } from 'app/shared/services/local-store.service';
@Component({
    selector: 'empresa-proveedor-delete-popup-app',
    templateUrl: './empresa-proveedor-delete-popup.component.html',
})
export class EmpresaProveedorDeletePopup implements OnInit {
    languages = language
    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        public dialogRef: MatDialogRef<EmpresaProveedorPopupComponent>,
        public translate: TranslateService,
        public localStorage: LocalStoreService
    ) {
        let idioma: string = localStorage.getItem('idioma');
        this.translate.use(idioma);
    }

    ngOnInit() {

    }

}