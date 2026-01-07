import { Component, OnInit, Inject, OnDestroy } from "@angular/core";
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog, MatDialogState } from "@angular/material/dialog";

import { UsuarioEmpresaService } from "app/services/softnet/usuario-empresa.service";
import { UsuarioBuscarComponent } from "../usuario-buscar/usuario-buscar.component";
import { ToastService } from "app/shared/services/toast-service";
import { SelectionType } from "@swimlane/ngx-datatable";
import { Subscription } from "rxjs";
import { BuscarEmpresaPopupComponent } from "./buscar-empresa-popup/buscar-empresa-popup.component";
import { TranslateService } from "@ngx-translate/core";
import { LocalStoreService } from "app/shared/services/local-store.service";
import {language} from "app/shared/language/language.properties"
const PARAM_MUCHAS_EMPRESAS : number = 5;

@Component({
  selector: "app-usuario-popup",
  templateUrl: "./usuario-popup.component.html",
  styleUrls: ["./usuario-popup.component.css"],
})
export class UsuarioPopupComponent implements OnInit, OnDestroy {
  SelectionType = SelectionType;

  page : number;

  dialogNumber: any;

  listaPerfiles: any[];
  listaEmpresa: any[];

  subscriptionPerfiles : Subscription
  subscriptionEmpresas : Subscription
  languages = language
  progressSpinnerMode

  texto: any;

  usuario : any = {
    codigoUsuario: 0,
    codEmpPadre: 0,
    nombreUsuario: "",
    correo: ""
  }

  isNew: boolean = false;

  response : any = {
    codUsuario: 0,
    correo: null,
    empresas: null,
    perfiles: null
  }

  empresasSeleccionadas : any[] = [];
  muchasEmpresas : boolean;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialog: MatDialog,
    private usuarioEmpresaService: UsuarioEmpresaService,
    private toastService: ToastService,
    public dialogRef: MatDialogRef<UsuarioPopupComponent>,
    public translate: TranslateService,
    public localStorage: LocalStoreService
  ) { 
    let idioma: string = localStorage.getItem('idioma');
    this.translate.use(idioma);
  }

  ngOnInit() {
    this.isNew = this.data.isNew;
    this.usuario = this.data.payload;

    this.listaEmpresa = this.data.listaEmpresa;
    this.listaPerfiles = this.data.listaPerfil;

    this.progressSpinnerMode = 'determinate';
    this.page = 1;

    if(this.listaPerfiles) {
      this.limpiarPerfiles()
      if(!this.isNew) this.procesarPerfiles()
    } else {
      this.usuarioEmpresaService.obtenerPerfiles().subscribe(
        response => {
          this.listaPerfiles = response
          this.limpiarPerfiles()
          if(!this.isNew) this.procesarPerfiles()
        }, err => {
          if(this.dialogRef.getState() == MatDialogState.OPEN) {
            this.toastService.showError("Error de conexión. No se pudo obtener empresas. Vuelva a intentarlo más tarde.", "Error")
            this.dialogRef.close(false);
          }
          console.error("Error: ", err)
        }
      )
    }

    if(this.listaEmpresa) {
      this.muchasEmpresas = this.listaEmpresa.length > PARAM_MUCHAS_EMPRESAS;
      if(!this.muchasEmpresas) this.limpiarEmpresas()
      if(!this.isNew) this.procesarEmpresas()
    } else {
      this.progressSpinnerMode = 'indeterminate'
      this.usuarioEmpresaService.obtenerEmpresas().subscribe(
        response => {
          this.progressSpinnerMode = 'determinate'
          this.listaEmpresa = response
          this.muchasEmpresas = this.listaEmpresa.length > PARAM_MUCHAS_EMPRESAS
          if(!this.muchasEmpresas) this.limpiarEmpresas()
          if(!this.isNew) this.procesarEmpresas()
        }, 
        err => {
          if(this.dialogRef.getState() == MatDialogState.OPEN) {
            this.toastService.showError("Error de conexión. No se pudo obtener empresas. Vuelva a intentarlo más tarde.", "Error")
            this.dialogRef.close(false);
          }
          console.error("Error: ", err)
        }
      )
    }

    this.dialogNumber = 1
  }

  ngOnDestroy() {
    if(this.subscriptionPerfiles) this.subscriptionPerfiles.unsubscribe()
    if(this.subscriptionEmpresas) this.subscriptionEmpresas.unsubscribe()
  }

  limpiarEmpresas() {
    for(let empresa of this.listaEmpresa) {
      this.empresasSeleccionadas.push({
        empresa: empresa,
        checked: false
      })
    }
  }

  limpiarPerfiles() {
    for(let perfil of this.listaPerfiles)
      perfil.checked = false;
  }

  procesarEmpresas() {
    this.progressSpinnerMode = 'indeterminate'
    this.subscriptionEmpresas = this.usuarioEmpresaService
      .obtenerEmpresasAsociadas(this.usuario.codigoUsuario, this.usuario.codEmpPadre)
      .subscribe(
        response => {
          this.progressSpinnerMode = 'determinate'
          if(this.muchasEmpresas) {
            for(let empresaAsociada of response) {
              for(let empresa of this.listaEmpresa) {
                if(empresaAsociada.codigoEmpresa == empresa.codigoEmpresa) {
                  this.empresasSeleccionadas.push(empresa)
                }
              }
            }
          } else {
            for(let empresaAsociada of response) {
              for(let empresaSeleccionada of this.empresasSeleccionadas) {
                if(empresaAsociada.codigoEmpresa == empresaSeleccionada.empresa.codigoEmpresa) {
                  empresaSeleccionada.checked = true;
                  break;
                }
              }
            }
          }
        }, 
        err => {
          console.error("Error al obtener empresas asociadas: ", err)
        }
      )
  }

  procesarPerfiles() {
    this.subscriptionPerfiles = this.usuarioEmpresaService
      .obtenerPerfilesAsociados(this.usuario.codigoUsuario, this.usuario.codEmpPadre)
      .subscribe(
        response => {
          for(let perfil of response) {
            for(let localPerfil of this.listaPerfiles) {
              if(perfil.codigoPerfil == localPerfil.codigoParametro) {
                localPerfil.checked = true;
                break;
              }
            }
          }
        }, 
        err => {
          console.log("error al obtener perfiles asociados: ", err)
        }
      )
  }

  guardar() {
    if (this.dialogNumber == 1) {
      this.response.codUsuario = this.usuario.codigoUsuario
      this.response.nombres = this.usuario.nombresUsuario
      this.response.apellidos = this.usuario.apellidosUsuario
      this.response.area = this.usuario.area;
      this.response.correo = this.usuario.correo;
      this.response.perfiles = this.listaPerfiles.filter(perfil => { return perfil.checked })
      this.response.empresas = this.obtenerEmpresasSeleccionada()
      
      if(this.validarDatos()) this.dialogRef.close(this.response)
    }
  }

  validarDatos() : boolean {
    let valido : boolean = true

    try {
      if(this.response.codUsuario < 1) {
        this.toastService.showWarning("Ningún usuario eligido", "Advertencia")
        valido = false
      }
  
      if(this.response.perfiles != null && this.response.perfiles.length < 1) {
        this.toastService.showWarning("Ningún perfil seleccionado", "Advertencia")
        valido = false
      }
  
      if(this.response.empresas != null && this.response.empresas.length < 1) {
        this.toastService.showWarning("Ninguna empresa seleccionada", "Advertencia")
        valido = false
      }

      let correo : string = this.response.correo;
      if(correo == null || correo.length < 1) {
        this.toastService.showWarning("Ningún correo proporcionado", "Advertencia")
        valido = false
      }
    } catch(err) {
      console.log("Error al validar: ", err)
      valido = false
    }

    return valido;
  }

  obtenerEmpresasSeleccionada() : any[] {
    if(this.muchasEmpresas) return this.empresasSeleccionadas

    let empresasSeleccionadas = this.empresasSeleccionadas.filter(empresa => { return empresa.checked })
    let empresas: any[] = []
    for(let empresaSeleccionada of empresasSeleccionadas)
      empresas.push(empresaSeleccionada.empresa)
    return empresas
  }

  openBuscarUsuario() {
    this.dialogNumber = 2
    let dialogRef: MatDialogRef<any> = this.dialog.open(UsuarioBuscarComponent,
      {
        //minWidth: '500px',
        //maxHeight: '98%',
        disableClose: true,
        data: {
          title: 'Buscar Usuario',
        }
      }
    )

    dialogRef.afterClosed().subscribe(
      res => {
        this.usuario.codigoUsuario = res.codigoUsuario
        this.usuario.docUsuario = res.documentoIdentidad
        this.usuario.nombreUsuario = res.nombreCompleto
        this.usuario.tipoDocumento = res.tipoDocumento
        this.usuario.nombresUsuario = res.nombres
        this.usuario.apellidosUsuario = res.apellidos
        this.usuario.area = res.area
       
        this.dialogNumber = 1;
    })
  }

  openBuscarEmpresa() {
    this.dialogNumber = 2
    const dialogRef : MatDialogRef<any> = this.dialog.open(BuscarEmpresaPopupComponent, {
      width: '500px',
      maxWidth: '98%',
      maxHeight: '98%',
      data: {
        listaEmpresa: this.listaEmpresa,
        empresasSeleccionadas: this.empresasSeleccionadas,
      }
    })

    dialogRef.afterClosed().subscribe(response => {this.dialogNumber = 1});
  }

  changePageTable(event) {
    this.page = event.page
  }

  quitarSeleccionado(empresa) {
    var index = this.empresasSeleccionadas.indexOf(empresa);
    if(index > -1) this.empresasSeleccionadas.splice(index, 1);
  }

}
