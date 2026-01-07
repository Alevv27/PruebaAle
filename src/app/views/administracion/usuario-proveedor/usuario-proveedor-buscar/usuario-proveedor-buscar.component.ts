import { Component, Inject, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatTableDataSource } from '@angular/material/table';
import { UsuarioClienteService } from 'app/services/softnet/usuario-cliente.service';
import { MatPaginator } from '@angular/material/paginator';
import { SelectionModel } from '@angular/cdk/collections';
import { UsuarioService } from 'app/services/softnet/usuario.service';
import { ToastService } from 'app/shared/services/toast-service';
import { Subscription } from 'rxjs';
import {language} from "app/shared/language/language.properties"
import { TranslateService } from '@ngx-translate/core';
import { LocalStoreService } from 'app/shared/services/local-store.service';
@Component({
  selector: 'app-usuario-proveedor-buscar',
  templateUrl: './usuario-proveedor-buscar.component.html',
  styleUrls: ['./usuario-proveedor-buscar.component.css']
})
export class UsuarioProveedorBuscarComponent implements OnInit {
  languages = language
  progressMode

  data: any[];
  selectionModel = new SelectionModel<[any]>(false, []);
  
  tipoCoincidencia: number;
  texto: string;
  page: number;
  totalElements: number;

  buscandoSubscription : Subscription;
  disabledRegistrarNuevoUsuario: boolean;
  creandoNuevoUsuario: boolean;
  nuevoUsuarioFormGroup: FormGroup;
  listaTipoDocumento: any[] = [];
  listaTipoEmpresa: any[] = [];

  constructor(
    @Inject(MAT_DIALOG_DATA) public matDialogData: any,
    private usuarioClienteService: UsuarioClienteService,
    private usuarioService: UsuarioService,
    private toastService: ToastService,
    public dialogRef: MatDialogRef<UsuarioProveedorBuscarComponent>,
    public translate: TranslateService,
    public localStorage: LocalStoreService
  ) {
    let idioma: string = localStorage.getItem('idioma');
    this.translate.use(idioma);
   }

  ngOnInit(): void {
    this.texto = "";
    this.page = 1;
    this.totalElements = 0;

    this.listaTipoEmpresa = [
      { id: 1, nombre: "Externo" },
      { id: 2, nombre: "Ambos" }
    ]

    this.nuevoUsuarioFormGroup = new FormGroup({
      tipoEmpresa: new FormControl(2, Validators.required),
      idTipoDocumento: new FormControl(null, Validators.required),
      documentoIdentidad: new FormControl(null, Validators.required),
      nombres: new FormControl(null, Validators.required),
      apellidos: new FormControl(null, Validators.required),
      telefono: new FormControl(null),
    })

    this.listarUsuarioEmpresa();
    this.obtenerDatosNecesarios();
  }

  private obtenerDatosNecesarios() {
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

  // Eventos
  updateFilter() {
    this.page = 1;
    this.listarUsuarioEmpresa();
  }

  changePageTable(event) {
    this.page = event.pageIndex + 1;
    this.listarUsuarioEmpresa();
  }

  seleccionado(row) {
    this.selectionModel.toggle(row)
  }

  tipoDocumentoChangedListener(event?) {
    let documentoIdentidadControl = this.nuevoUsuarioFormGroup.controls['documentoIdentidad'];
    documentoIdentidadControl.reset();

    documentoIdentidadControl.clearValidators();
    
    // Setting nuevos validadores
    documentoIdentidadControl.setValidators(this.validatorsPorTipoDocumento(this.nuevoUsuarioFormGroup.value.idTipoDocumento))

    this.nuevoUsuarioFormGroup.updateValueAndValidity();
  }

  continuar() {
    if (!this.selectionModel.hasValue()) {
      this.toastService.showWarning('Debe seleccionar un usuario', 'Advertencia');
      return;
    }

    let usuario : any = {...this.selectionModel.selected[0]};
    if(usuario.nro_secuencia_firma > 0) {
      this.toastService.showWarning('El usuario elegido ya se encuentra asociado', 'Advertencia');
      return;
    }

    usuario.tipoDocumento = this.listaTipoDocumento.filter(td => {return td.codigoParametro == usuario.idTipoDocumento})[0].valor

    this.dialogRef.close(usuario);
  }

  // Métodos
  listarUsuarioEmpresa() {
    if (this.buscandoSubscription != null) this.buscandoSubscription.unsubscribe();
    this.progressMode = 'indeterminate'
    this.buscandoSubscription = this.usuarioClienteService.buscarUsuario(
      this.texto, 
      this.page - 1,
      this.tipoCoincidencia || 0
      )
      .subscribe(res => {
        this.progressMode = 'determinate'
        this.data = res.content;
        this.totalElements = res.totalElements;
      });
  }

  agregarNuevoUsuario() {
    this.creandoNuevoUsuario = true;
  }

  cancelarAgregarNuevoUsuario() {
    this.creandoNuevoUsuario = false;
    this.nuevoUsuarioFormGroup.reset();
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
          this.listarUsuarioEmpresa();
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
        validators.push(Validators.pattern('[a-zA-Z0-9]{1,}'))
      break;
      case 3: // Pasaporte
        validators.push(Validators.pattern('[a-zA-Z0-9]{1,}'))
      break;
      case 4: // RUC
        validators.push(Validators.pattern('[0-9]{11}'))
      break;
      default: // Otros
    }

    return validators;
  }

}
