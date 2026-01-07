import { Component, EventEmitter, OnInit, Output } from "@angular/core";
import { MenuService } from "app/services/softnet/menu.service";
import { language } from "app/shared/language/language.properties";
import { LocalStoreService } from "app/shared/services/local-store.service";

export const SELECTED_EMPRESA_ASOCIADA_KEY = "selectedEmpresaAsociada";
export const EMPRESAS_ASOCIADAS_KEY = "empresasAsociadas";

@Component({
    selector: 'empresa-picker',
    templateUrl: './empresa-picker.component.html',
    styleUrls: ['./empresa-picker.component.css']
})
export class EmpresaPickerComponent implements OnInit {
    languages = language

    selectedEmpresa: any
    empresasAsociadas: any[]

    @Output('selectionChange') selectionChangedEventEmitter = new EventEmitter<any>();

    constructor(
        private localStoreService: LocalStoreService,
        private menuService: MenuService,
    ) {}

    ngOnInit() {
        this.cargarEmpresas()
    }

    seleccionarChangeEvent() {
        this.seleccionarEmpresa(this.selectedEmpresa);
    }

    private cargarEmpresas() {
        // Buscar empresas en el LocalStorage
        const empresas = this.localStoreService.getItem(EMPRESAS_ASOCIADAS_KEY);

        if(!empresas) {
            // Solicital al backend las empresas asociadas
            this.menuService.obtenerSociedades().subscribe(r => {
                this.empresasAsociadas = r.sociedades;
                this.seleccionarEmpresa(this.empresasAsociadas[0])
            }, err => {
                console.log('Error al obtener empresas asociadas: ', err)
            })
        } else {
            this.empresasAsociadas = empresas;

            const selectedEmpresa = this.localStoreService.getItem(SELECTED_EMPRESA_ASOCIADA_KEY);

            if(selectedEmpresa) {
                this.seleccionarEmpresa(selectedEmpresa);
            } else {
                // Seleccionar la primera empresa por defecto
                this.seleccionarEmpresa(this.empresasAsociadas[0])
            }
        }
    }

    private seleccionarEmpresa(empresa) {
        if(empresa) {
            this.selectedEmpresa = empresa
            this.localStoreService.setItem(SELECTED_EMPRESA_ASOCIADA_KEY, empresa);
            this.selectionChangedEventEmitter.emit(this.selectedEmpresa);
        }
    }

}