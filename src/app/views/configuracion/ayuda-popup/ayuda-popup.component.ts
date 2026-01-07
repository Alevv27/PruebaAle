import { Component, OnInit } from "@angular/core";
import { MatDialogRef } from "@angular/material/dialog";
import { MenuService } from "app/services/softnet/menu.service";
import { LocalStoreService } from 'app/shared/services/local-store.service';
import { TranslateService } from '@ngx-translate/core';
import {language} from "app/shared/language/language.properties"

@Component({
    selector: "app-ayuda-popup",
    templateUrl: "./ayuda-popup.component.html"
})
export class AyudaPopupComponent implements OnInit {

    contacto: string
    email: string
    telefono: string
    languages = language
    constructor(
        public dialogRef : MatDialogRef<AyudaPopupComponent>,
        private menuService : MenuService,
        private localStorage:LocalStoreService,
        public translate: TranslateService
    ) {
        let idioma: string = localStorage.getItem('idioma');
        this.translate.use(idioma);
    }


    ngOnInit() {
        this.solicitarDatosAyuda();
    }

    solicitarDatosAyuda() {
        this.menuService.obtenerDatosAyuda().subscribe(
            response => {
                if(response.estado) {
                    try {
                        this.contacto = response.valores[0]
                        this.email = response.valores[1]
                        this.telefono = response.valores[2]
                    } catch (error) {
                        console.error("Errro al obtener valores de ayuda: " + error)
                    }
                }
            }, 
            err => {
                console.error('No se pudo obtener datos de ayuda: ' + err);
            }
        );
    }

    close() {
        this.dialogRef.close();
    }

}