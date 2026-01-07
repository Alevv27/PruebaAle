import { Component, OnInit, Inject } from "@angular/core";
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog, MatDialogState } from "@angular/material/dialog";
import { FormBuilder, Validators, FormGroup } from "@angular/forms";
import { UsuarioClienteService } from "app/services/softnet/usuario-cliente.service";
import { UsuarioProveedorBuscarComponent } from "../usuario-proveedor-buscar/usuario-proveedor-buscar.component";
import { ToastService } from "app/shared/services/toast-service";
import {language} from "app/shared/language/language.properties"
import { TranslateService } from "@ngx-translate/core";
import { LocalStoreService } from "app/shared/services/local-store.service";
import { BuscarEmpresaPopupComponent } from "../../usuario/usuario-popup/buscar-empresa-popup/buscar-empresa-popup.component";
const PARAM_MUCHAS_EMPRESAS : number = 5;

@Component({
  selector: 'app-usuario-proveedor-popup',
  templateUrl: './usuario-proveedor-popup.component.html',
  styleUrls: ["./usuario-proveedor-popup.component.css"],
})
export class UsuarioProveedorPopupComponent implements OnInit {
  nuevo: boolean; //Nuevo
  numDialog: number;

  form: any;

  listaPerfiles: any[];
  listaEmpresa: any[];

  listaPerfilSeleccionadas: any[] = [];
  listaEmpresaSeleccionadas: any[] = [];

  languages = language
  texto: any;

  cargandoEmpresas: boolean;
  cargandoPerfiles: boolean;

  muchasEmpresas: boolean;

  dialogNumber: number;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private usuarioClienteService: UsuarioClienteService,
    private dialog: MatDialog,
    public dialogRef: MatDialogRef<UsuarioProveedorPopupComponent>,
    private toastService: ToastService,
    public translate: TranslateService,
    public localStorage: LocalStoreService
  ) {
    let idioma: string = localStorage.getItem('idioma');
    this.translate.use(idioma);
   }

  ngOnInit() {
    this.numDialog = 1;

    this.listaEmpresa = this.data.listaEmpresa;
    this.listaPerfiles = this.data.listaPerfil;
    this.nuevo = this.data.accion

    for(let empresa of this.listaEmpresa) empresa.checked = false;
    for(let perfil of this.listaPerfiles) perfil.checked = false;

    if(this.listaEmpresa) {
      this.muchasEmpresas = this.listaEmpresa.length > PARAM_MUCHAS_EMPRESAS;
      if(!this.muchasEmpresas) this.limpiarEmpresas()
      if(!this.nuevo) this.procesarEmpresas()
    } else {
      this.cargandoEmpresas = true
      this.usuarioClienteService.listar().subscribe(
        response => {
          this.cargandoEmpresas = false
          this.listaEmpresa = response.listaEmpresa
          this.muchasEmpresas = this.listaEmpresa.length > PARAM_MUCHAS_EMPRESAS
          if(!this.muchasEmpresas) this.limpiarEmpresas()
          if(!this.nuevo) this.procesarEmpresas()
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

    this.buildItemForm(this.data.payload);
    this.listadoPerfil(this.data.payload);
  }

  buildItemForm(item) {
    this.form = {
      codigoUsuario: item.codigoUsuario || 0,
      docUsuario: item.docUsuario || "",
      tipoDocumento: item.tipoDocumento || "",
      nombres: item.nombresUsuario || "",
      apellidos: item.apellidosUsuario || "",
      empresas: [],
      cargo: item.cargo || "",
      correo: item.correo || "",
      perfiles: []
    };
  }

  private limpiarEmpresas() {
    for(let empresa of this.listaEmpresa) {
      this.listaEmpresaSeleccionadas.push({
        empresa: empresa,
        checked: false
      })
    }
  }

  private limpiarPerfiles() {
    for(let perfil of this.listaPerfiles)
      perfil.checked = false;
  }

  private procesarEmpresas() {
    this.cargandoEmpresas = true
    this.usuarioClienteService
      .obtenerInfoUsuarioExterno(this.data.payload.codigoUsuario)
      .subscribe(
        response => {
          this.cargandoEmpresas = false
          if(this.muchasEmpresas) {
            for(let empresaAsociada of response.empresas) {
              for(let empresa of this.listaEmpresa) {
                if(empresaAsociada.codigoEmpresa == empresa.codigoEmpresa) {
                  this.listaEmpresaSeleccionadas.push(empresa)
                }
              }
            }
          } else {
            for(let empresaAsociada of response.empresas) {
              for(let empresaSeleccionada of this.listaEmpresaSeleccionadas) {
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

  openBuscarEmpresa() {
    this.dialogNumber = 2
    const dialogRef : MatDialogRef<any> = this.dialog.open(BuscarEmpresaPopupComponent, {
      width: '500px',
      maxWidth: '98%',
      maxHeight: '98%',
      data: {
        listaEmpresa: this.listaEmpresa,
        empresasSeleccionadas: this.listaEmpresaSeleccionadas,
      }
    })

    dialogRef.afterClosed().subscribe(response => {this.dialogNumber = 1});
  }

  submit() {
    if (this.numDialog == 1) {

      this.listaPerfilSeleccionadas = this.listaPerfiles.filter(p => { return p.checked })
      this.listaEmpresaSeleccionadas = this.obtenerEmpresasSeleccionada()

      this.form.empresas = this.listaEmpresaSeleccionadas;
      this.form.perfiles = this.listaPerfilSeleccionadas;

      if (this.validarDatos()) this.dialogRef.close(this.form);
    }
  }

  private obtenerEmpresasSeleccionada() : any[] {
    if(this.muchasEmpresas) return this.listaEmpresaSeleccionadas

    let empresasSeleccionadas = this.listaEmpresaSeleccionadas.filter(empresa => { return empresa.checked })
    let empresas: any[] = []
    for(let empresaSeleccionada of empresasSeleccionadas)
      empresas.push(empresaSeleccionada.empresa)
    return empresas
  }

  listadoPerfil(registro) {
    for (let perfil of this.listaPerfiles) {
      perfil.checked = false;

      if (registro.listaUsuarioPerfil != null) {
        for (let usuarioPerfil of registro.listaUsuarioPerfil) {
          if (usuarioPerfil == "F" && perfil.descripcion == "FIRMANTE") {
            perfil.checked = true;
            break;
          }
          if (usuarioPerfil == "I" && perfil.descripcion == "INFORMADO") {
            perfil.checked = true;
            break;
          }
          if (usuarioPerfil == "V" && perfil.descripcion == "VERIFICADOR") {
            perfil.checked = true;
            break;
          }
        }
      }

    }
  }

  changeStatus(event, index) {
    this.listaPerfiles[index].checked = event.checked;
  }

  openBuscarPopUp() {
    this.numDialog = 2;

    let dialogRef: MatDialogRef<any> = this.dialog.open(UsuarioProveedorBuscarComponent, {
      //width: '500px',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(res => {
      if (res) {
        if (this.form.codigoEmpresa > 0) {
          this.usuarioClienteService.consultarAsociacion(res.codigoUsuario, this.form.codigoEmpresa)
            .subscribe(
              response => {
                if (response.estado) {
                  if (!response.asociacion) {
                    this.form.codigoUsuario = res.codigoUsuario;
                    this.form.docUsuario = res.documentoIdentidad;
                    this.form.tipoDocumento = res.tipoDocumento;
                    this.form.nombres = res.nombres;
                    this.form.apellidos = res.apellidos;
                  } else {
                    this.toastService.showWarning("El usuario ya está asociado con la empresa", "Advertencia");
                  }
                }
              },
              err => {
                console.log("Error: ", err)
              }
            )
        } else {
          this.form.codigoUsuario = res.codigoUsuario;
          this.form.nombres = res.nombres;
          this.form.docUsuario = res.documentoIdentidad;
          this.form.tipoDocumento = res.tipoDocumento;
          this.form.apellidos = res.apellidos;
        }
      }

      this.numDialog = 1;
    });
  }

  seleccionar(codEmpresa) {
    if (this.form.codigoUsuario > 0) {
      this.usuarioClienteService
        .consultarAsociacion(this.form.codigoUsuario, codEmpresa)
        .subscribe(
          response => {
            if (response.estado) {
              if (response.asociacion) {
                this.form.codigoEmpresa = 0;
                this.toastService.showWarning("El usuario ya está asociado con esa empresa", "Advertencia")
              }
            }
          },
          err => {
            this.form.codigoEmpresa = 0;
            this.toastService.showError('No se pudo consultar de la asociación del la empresa. Intentelo más tarde', 'Error de conexión');
            console.error("Error: ", err)
          }
        )
    }
  }

  validarDatos(): boolean {
    if (this.form.codigoUsuario > 0) {
      if (this.listaEmpresaSeleccionadas && this.listaEmpresaSeleccionadas.length > 0) {
        if (this.form.nombres && this.form.nombres.length > 0) {
          if (this.form.apellidos && this.form.apellidos.length > 0) {
            if (this.form.correo && this.form.correo.length > 0) {
                if(this.listaPerfilSeleccionadas.length > 0) {
                  return true;
                } else {
                  this.toastService.showWarning('Debe seleccionar al menos un perfil', 'Advertencia');
                }
            } else {
              this.toastService.showWarning('Es necesario un correo', 'Advertencia');
            }
          } else {
            this.toastService.showWarning('Los apellidos no pueden estar vacios', 'Advertencia');
          }
        } else {
          this.toastService.showWarning('Los nombres no pueden estar vacios', 'Advertencia');
        }
      } else {
        this.toastService.showWarning('Ninguna empresa seleccionada', 'Advertencia');
      }
    } else {
      this.toastService.showWarning('Ningún usuario seleccionado', 'Advertencia');
    }

    return false;
  }

}
