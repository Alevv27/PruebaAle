import { Component, Inject, OnInit } from "@angular/core";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { TranslateService } from "@ngx-translate/core";
import { SelectionType } from "@swimlane/ngx-datatable";
import { LocalStoreService } from "app/shared/services/local-store.service";
import { ToastService } from "app/shared/services/toast-service";
import {language} from "app/shared/language/language.properties"
@Component({
    selector: 'buscar-empresa-popup',
    templateUrl: './buscar-empresa-popup.component.html',
})
export class BuscarEmpresaPopupComponent implements OnInit {
    SelectionType = SelectionType

    texto : string
    listaEmpresa : any[]
    empresasSeleccionadas : any[]
    totalEmpresas : any[]
    languages = language
    
    constructor(
        @Inject(MAT_DIALOG_DATA) public data : any,
        public dialogRef : MatDialogRef<BuscarEmpresaPopupComponent>,
        private toastService : ToastService,
        public translate: TranslateService,
        public localStorage: LocalStoreService
    ) {
        let idioma: string = localStorage.getItem('idioma');
        this.translate.use(idioma);
    }

    ngOnInit() {
        this.totalEmpresas = this.data.listaEmpresa
        this.listaEmpresa = this.totalEmpresas
        this.empresasSeleccionadas = this.data.empresasSeleccionadas || []
    }

    buscar() {
        this.listaEmpresa = this.totalEmpresas.filter(
            empresa => {
                let razonSocial : string = empresa.razonSocial
                return razonSocial.toLowerCase().search(this.texto.toLowerCase() || "") > -1
            }
        );
    }

    guardar() {
        if(this.empresasSeleccionadas && this.empresasSeleccionadas.length > 0) 
            this.dialogRef.close(this.empresasSeleccionadas)
        else
            this.toastService.showWarning('Ninguna empresa seleccionada', 'Advertencia')
    }

    cancelar() {
        
    }

}