import { Component, OnInit, Inject } from '@angular/core';
import { MatTableDataSource } from "@angular/material/table";
import { DataentryService } from 'app/services/softnet/dataentry.service';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ToastService } from 'app/shared/services/toast-service';
import { Subscription } from 'rxjs';
import { ColumnMode, SelectionType } from '@swimlane/ngx-datatable';
import { language } from "app/shared/language/language.properties"

@Component({
  selector: 'app-proceso-popup',
  templateUrl: './proceso-popup.component.html',
  styleUrls: ['./proceso-popup.component.css']
})
export class ProcesoPopupComponent implements OnInit {
  languages = language
  ColumnMode = ColumnMode
  SelectionType = SelectionType
  
  selectedUsuarios : any[] = []

  dataSource = new MatTableDataSource<any>([]);
  
  listaTipoEmpresa : any[]
  data : any
  param : any = {}
  idEmpresa : any;
  
  texto : string
  pageIndex : number

  totalElements : number;
  pageSize : number;
  isProvider : boolean;
  cargando : boolean;

  constructor(
    @Inject(MAT_DIALOG_DATA) private inputData,
    private dataEntryService: DataentryService,    
    public dialogRef: MatDialogRef<ProcesoPopupComponent>,
    public toastService: ToastService,
  ) {}

  ngOnInit(): void {
    this.texto = ""
    this.pageIndex = 1
    this.idEmpresa = 0;
    this.isProvider = this.inputData.idProvider
    this.cargarTipoEmpresas();

    this.data = {};
  }

  keyUp(event) {
    this.texto = event.target.value;
    this.pageIndex = 1;
    this.buscar();
  }

  cargarTipoEmpresas() {
    if(this.inputData.listTipoEmpresa)
      this.listaTipoEmpresa = this.inputData.listTipoEmpresa
    else {
      this.cargando = true;
      this.dataEntryService.listar(this.inputData.idProvider).subscribe(data => {
        this.cargando = false;
        this.listaTipoEmpresa = data;
        if(this.listaTipoEmpresa && this.listaTipoEmpresa.length > 0) {
          this.select(this.listaTipoEmpresa[0].codigoEmpresa)
        }
      });
    }
  }

  select(codEmpresa) {
    this.idEmpresa = codEmpresa;

    for(let empresa of this.listaTipoEmpresa) {
      if(empresa.codigoEmpresa === codEmpresa)
        this.nombreEmpresa = empresa.razonSocial;
    }

    this.pageIndex = 1;
    this.buscar();
  }

  pageChangedListener(event) {
    this.pageIndex = event.page;
    this.buscar();
  }

  private nombreEmpresa : string
  private observable : Subscription

  buscar() {
    this.cargando = true;

    if(this.observable != null) this.observable.unsubscribe();

    this.param.texto = this.texto;
    this.param.page = this.pageIndex - 1;
    this.param.codigoEmpresa = this.idEmpresa;

    this.observable = this.dataEntryService.listarUsuarioEmpresaPaginado(this.param).subscribe(page => {
      this.cargando = false;

      for(let integrante of page.content) {
        integrante.nombreEmpresa = this.nombreEmpresa
        integrante.codigoEmpresa = this.idEmpresa
      }

      this.dataSource.data = page.content;
      this.totalElements = page.totalElements;

      for(let usuario of page.content) {
        for(let usuarioSeleccionado of this.selectedUsuarios) {
          if(usuarioSeleccionado.codigoUsuario == usuario.codigoUsuario 
            && usuarioSeleccionado.codigoEmpresa == usuario.codigoEmpresa) {
              this.reemplazar(usuarioSeleccionado, usuario);
              break;
            }
        }
      }
    });
  }

  guardar() {
    if(this.selectedUsuarios.length > 0) {
      let result = {
        listaUsuarios: this.selectedUsuarios
      }

      this.dialogRef.close(result)
    } else
      this.toastService.showWarning("Ningun usuario seleccionado", "Advertencia");
  }

  private reemplazar(usuarioSeleccionado, nuevoUsuario) {
    this.selectedUsuarios.splice(this.selectedUsuarios.indexOf(usuarioSeleccionado), 1);
    this.selectedUsuarios.push(nuevoUsuario)
  }
}
