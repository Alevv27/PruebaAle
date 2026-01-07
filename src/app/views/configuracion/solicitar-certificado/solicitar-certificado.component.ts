import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';


import { language } from "app/shared/language/language.properties"

import { TranslateService } from '@ngx-translate/core';
import { LocalStoreService } from "app/shared/services/local-store.service";
@Component({
    selector: 'app-solicitar-certificado',
    templateUrl: './solicitar-certificado.component.html'
})
export class SolicitarCertificadoComponent implements OnInit {
    languages = language


    constructor(
        public localStorage: LocalStoreService,
        public translate: TranslateService
    ) {
        let idioma: string = localStorage.getItem('idioma');
      //  console.log('idioma ',idioma)
        this.translate.use(idioma);
    }

    ngOnInit() {
    }

}