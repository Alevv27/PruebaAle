import { Component, OnInit, Inject, ViewChild, AfterViewInit } from "@angular/core";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { FormBuilder, Validators, FormGroup, Validator, ValidatorFn } from "@angular/forms";

import { FormControl } from "@angular/forms";
import { UsuarioEmpresaService } from "app/services/softnet/usuario-empresa.service";
import { SelectionModel } from "@angular/cdk/collections";
import { ColumnMode } from "@swimlane/ngx-datatable";
import { UsuarioService } from "app/services/softnet/usuario.service";
import { ToastService } from "app/shared/services/toast-service";
import { TranslateService } from "@ngx-translate/core";
import { LocalStoreService } from "app/shared/services/local-store.service";
import {language} from "app/shared/language/language.properties"
export interface PeriodicElement {
  name: string;
  position: number;
  weight: number;
  symbol: string;
}

@Component({
  selector: "app-usuario-buscar",
  templateUrl: "./usuario-buscar.component.html",
  styleUrls: ["./usuario-buscar.component.css"],
})
export class UsuarioBuscarComponent implements OnInit, AfterViewInit {
  progressMode
  languages = language
  data: any[];
  itemForm: FormGroup;
  selectionModel = new SelectionModel<any[]>(false, []);

  tipoCoincidencia: number;
  texto: any;
  page: number;
  totalElements: number;

  ColumnMode = ColumnMode;

  disabledRegistrarNuevoUsuario: boolean;
  creandoNuevoUsuario: boolean;
  nuevoUsuarioFormGroup: FormGroup;
  listaTipoDocumento: any[];
  listaTipoEmpresa: any[];

  constructor(
    @Inject(MAT_DIALOG_DATA) private matDialogData: any,
    private usuarioEmpresaService: UsuarioEmpresaService,
    private usuarioService: UsuarioService,
    private toastService: ToastService,
    private formBuilder: FormBuilder,
    public dialogRef: MatDialogRef<UsuarioBuscarComponent>,
    public translate: TranslateService,
    public localStorage: LocalStoreService
  ) {         
    let idioma: string = localStorage.getItem('idioma');
    this.translate.use(idioma);
}

  ngOnInit(): void {
    this.progressMode = 'determinate'
    this.texto = "";
    this.page = 1;
    this.totalElements = 0;
    this.tipoCoincidencia = 0;

    this.listaTipoEmpresa = [
      { id: 0, nombre: "Empresa" },
      { id: 2, nombre: "Ambos" }
    ]

    this.obtenerDatosNecesarios();
    this.listarUsuarios();
    this.buildItemForm();
  }

  private obtenerDatosNecesarios() {
    if (this.matDialogData.listaTipoDocumento)
      this.listaTipoDocumento = this.matDialogData.listaTipoDocumento;
    else {
      this.usuarioService.getListTipoDocumentos().subscribe(
        response => {
          if (response.estado) {
            this.listaTipoDocumento = response.listaTipoDocumentos;
          } else {
            this.toastService.showWarning(response.mensaje, "Error de conexión");
          }
        },
        err => {
          this.toastService.showError('Error de conexión', 'Error');
          console.log('Error: ', err);
        }
      )
    }
  }

  private observable;

  listarUsuarios() {
    if (this.observable != null) this.observable.unsubscribe();

    this.progressMode = 'indeterminate'
    this.observable = this.usuarioEmpresaService.listarUsuario(this.texto, this.page - 1, this.tipoCoincidencia || 0)
      .subscribe((res) => {
        this.data = res.content;
        this.totalElements = res.totalElements;
        this.progressMode = 'determinate'
      });
  }

  updateFilter(event) {
    this.texto = event.target.value.toLowerCase();
    this.page = 1;

    this.listarUsuarios();
  }

  ngAfterViewInit() {
  }

  changePageTable(event) {
    this.page = event.pageIndex + 1;
    this.listarUsuarios();
  }

  buildItemForm() {
    this.itemForm = this.formBuilder.group({
      codigoUsuario: [0],
      documentoIdentidad: "",
      idTipoDocumento: 0,
      nombreCompleto: [""],
      nombres: "", 
      apellidos: "",
      nroAsociaciones: 0,
    });

    this.nuevoUsuarioFormGroup = new FormGroup({
      tipoEmpresa: new FormControl(2, Validators.required),
      idTipoDocumento: new FormControl(0, Validators.required),
      documentoIdentidad: new FormControl(null, Validators.required),
      nombres: new FormControl(null, Validators.required),
      apellidos: new FormControl(null, Validators.required),
      telefono: new FormControl(null),
      // ...
    })
  }

  seleccionado(row) {
    this.selectionModel.toggle(row)
    this.itemForm.patchValue({
      codigoUsuario: row.codigoUsuario,
      documentoIdentidad: row.documentoIdentidad,
      idTipoDocumento: row.idTipoDocumento,
      nombres: row.nombres,
      apellidos: row.apellidos,
      nombreCompleto: row.nombreCompleto,
      nroAsociaciones: row.nro_secuencia_firma,
    });
  }

  submit() {
    if(this.itemForm.value.nroAsociaciones > 0) {
      this.toastService.showWarning('Este usuario ya se encuentra asociado', 'Advertencia');
      return;
    }

    let usuario = {...this.itemForm.value};
    usuario.tipoDocumento = this.listaTipoDocumento.filter(td => {return td.codigoParametro == usuario.idTipoDocumento})[0].valor;

    this.dialogRef.close(usuario);
  }

  agregarNuevoUsuario() {
    this.creandoNuevoUsuario = true;
  }

  cancelarAgregarNuevoUsuario() {
    this.creandoNuevoUsuario = false;
    this.nuevoUsuarioFormGroup.reset();
  }

  tipoDocumentoChangedListener(event?) {
    let documentoIdentidadControl = this.nuevoUsuarioFormGroup.controls['documentoIdentidad'];
    documentoIdentidadControl.reset();

    documentoIdentidadControl.clearValidators();
    
    // Setting nuevos validadores
    documentoIdentidadControl.setValidators(this.validatorsPorTipoDocumento(this.nuevoUsuarioFormGroup.value.idTipoDocumento))

    this.nuevoUsuarioFormGroup.updateValueAndValidity();
  }

  registrarNuevoUsuario() {
    this.disabledRegistrarNuevoUsuario = true;
    this.progressMode = 'indeterminate';

    this.usuarioService.insert(this.nuevoUsuarioFormGroup.value).subscribe(
      response => {    
        this.progressMode = 'determinate'

        if (response.estado) {
          this.toastService.showSuccess(response.mensaje, "Éxito")
          this.creandoNuevoUsuario = false;
          this.listarUsuarios();
        } else
          this.toastService.showWarning(response.mensaje, "Advertencia")
        
        this.disabledRegistrarNuevoUsuario = false;
      },
      err => {
        this.progressMode = 'determinate'
        this.toastService.showError("Error de conexión", "Error");
        console.log('Error: ', err);
      }
    )
  }

  private validatorsPorTipoDocumento(idTipoDocumento) : ValidatorFn[] {
    let validators = [Validators.required];

    switch(idTipoDocumento) {
      case 1: // DNI
        validators.push(Validators.pattern('[0-9]{8}'))
      break;
      case 2: // Carnet de extranjeria
        Validators.pattern(/^[a-zA-Z0-9]{8,12}$/)
      break;
      case 3: // Pasaporte
      break;
      case 4: // RUC
        validators.push(Validators.pattern('[0-9]{11}'))
      break;
      default: // Otros
    }

    return validators;
  }

}
