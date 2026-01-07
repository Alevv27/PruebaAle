import { Component, OnDestroy, OnInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { MatDialogRef, MatDialog } from '@angular/material/dialog';
import { AppLoaderService } from '../../../shared/services/app-loader/app-loader.service';
import { UsuarioPopupComponent } from '../usuario/usuario-popup/usuario-popup.component';
import { MatSidenav } from '@angular/material/sidenav';
import { egretAnimations } from "../../../shared/animations/egret-animations";
import { UsuarioEmpresaService } from 'app/services/softnet/usuario-empresa.service';
import { ToastService } from 'app/shared/services/toast-service';
import { UsuarioProveedorDeletePopupComponent } from '../usuario-proveedor/usuario-proveedor-delete-popup/usuario-proveedor-delete-popup.component';
import { LocalStoreService } from 'app/shared/services/local-store.service';
import { Moment } from 'moment';
import * as moment from 'moment';
import { AdministracionUtilService } from '../administracion-util.service';
import { TranslateService } from '@ngx-translate/core';
import {language} from "app/shared/language/language.properties";
import { TourGuideService } from "app/shared/services/tour-guide.service";
import { usuario } from 'app/shared/language/traducciones.properties';

@Component({
  selector: 'app-usuario',
  templateUrl: './usuario.component.html',
  styleUrls: ['./usuario.component.css', '../administracion.comun.css'],
  animations: egretAnimations
})
export class UsuarioComponent implements OnInit {
  public data: any[];
  public temp: any[];

  listaUsuarios: any[];

  listaPerfil: any[];
  listaEmpresa: any[];

  listaTipoEmpresa: any[];

  razonSocial: string

  loading: boolean

  texto: string;
  selectedPerfiles: any[];
  page: number;
  count: number;

  fechaDesde: Moment;
  fechaHasta: Moment;
  languages:any=[]
  buscandoSubscription: Subscription;
  traduccion = usuario;

  constructor(
    private usuarioEmpresaService: UsuarioEmpresaService,
    private dialog: MatDialog,
    private loader: AppLoaderService,
    private toastService: ToastService,
    private administracionUtilService: AdministracionUtilService,
    public localStorage: LocalStoreService,
    public composeDialog: MatDialog  ,
    public translate: TranslateService,
    private TourGuideService:TourGuideService
  ) { 

    let idioma: string = localStorage.getItem('idioma');
    this.translate.use(idioma);
  }

  ngOnInit() {
    const razonSocialGrupo = this.localStorage.getItem('razonSocialGrupo')
    if(razonSocialGrupo) this.razonSocial = razonSocialGrupo + ': '
    
    this.loading = false;

    this.texto = "";
    this.selectedPerfiles = [];

    this.page = 1;
    this.count = 0;

    this.fechaDesde = moment().subtract(5, 'days');
    this.fechaHasta = moment();

    this.consultar();
    this.cargarDatosNecesarios()
    this.configLanguage()
  }

  cargarDatosNecesarios() {
    this.usuarioEmpresaService.obtenerEmpresas().subscribe(
      response => {
        this.listaEmpresa = response
      },
      err => {
        console.error("Error al obtener empresas: ", err)
      }
    )

    this.usuarioEmpresaService.obtenerPerfiles().subscribe(
      response => {
        this.listaPerfil = response
      },
      err => {
        console.error("Error al obtener perfiles: ", err)
      }
    )
  }

  updateFilter() {
    this.page = 1;
    this.consultar();
  }

  changePageTable(event) {
    this.page = event.page;
    this.consultar();
  }

  enviarClave(row) {
    this.loader.open();
    this.usuarioEmpresaService
      .enviarClave(row.codigoUsuario, row.correo).subscribe(
        res => {
          this.loader.close()

          if (res.estado) {
            this.toastService.showSuccess(res.mensaje, 'Éxito')
          } else {
            this.toastService.showError(res.mensaje, 'Error')
          }
        },
        err => {
          this.loader.close()

          console.error('Error de conexión: ', err)
          this.toastService.showError('Error de conexión', 'Error')
        }
      )
  }

  openPopUp(data: any = {}, isNew?) {
    let title = isNew ? 'Nuevo Usuario de Empresa' : 'Actualizar Datos de Usuario';
    let dialogRef: MatDialogRef<any> = this.dialog.open(UsuarioPopupComponent, {
      width: '580px',
      maxWidth: '90%',
      maxHeight: '96%',
      disableClose: true,
      data: {
        title: title,
        payload: data,
        listaEmpresa: this.listaEmpresa,
        listaUsuario: this.listaUsuarios,
        listaPerfil: this.listaPerfil,
        isNew: isNew,
      }
    })

    dialogRef.afterClosed()
      .subscribe(res => {
        if (!res) return;

        if (isNew) {
          this.loader.open();
          this.usuarioEmpresaService.saveUsuario(res).subscribe(r => {
            this.loader.close();

            if (r != null && r.estado != null) {
              if (r.estado) {
                this.consultar();
                this.toastService.showSuccess("Se registró el usuario correctamente", 'Éxito');
              } else this.toastService.showError("No se pudo registrar el usuario", 'Error');
            }

          }, err => {
            console.error("Error de conexión al crear usuario: ", err);
            this.loader.close()
            this.toastService.showError("Error de conexión", "Error")
          }
          );
        } else {
          this.loader.open();
          this.usuarioEmpresaService.saveUsuario(res).subscribe(r => {
            this.loader.close();

            if (r != null && r.estado != null) {
              if (r.estado) {
                this.consultar();
                this.toastService.showSuccess("Se guardó los cambios correctamente", 'Éxito')
              } else this.toastService.showError("Error al guardar los cambios", 'Error');
            }

          }, err => {
            console.error("Error de conexión al modificar usuario: ", err);
            this.loader.close()
            this.toastService.showError("Error de conexión", "Error")
          }
          );

        }
      })
  }


  configLanguage(){

    this.languages.modificar=language.modificar
    this.languages.registrar=language.registrar
 
    this.languages.headerUltModifcacion=language.headerUltModifcacion
    this.languages.headerAccion=language.headerAccion
    this.languages.headerEmpresa=language.headerEmpresa
    this.languages.headerUsuario=language.headerUsuario
    this.languages.headerCorreos=language.headerCorreos
    this.languages.headerPerfil=language.headerPerfil
    this.languages.consultar=language.consultar
    this.languages.cancelar=language.cancelar
    this.languages.buscar=language.buscar
    this.languages.desde=language.desde
    this.languages.hasta=language.hasta
    this.languages.perfiles=language.perfiles
    this.languages.usuarioEmpresa=language.usuarioEmpresa  
    /* console.log(' empre',this.languages) */
  }

  openDeleteDialog(registro) {
    let dialogRef: MatDialogRef<any> = this.dialog.open(UsuarioProveedorDeletePopupComponent,
      {
        width: '370px',
        disableClose: true
      });

    dialogRef.afterClosed().subscribe(res => {
      if (res) {
        try {
          this.usuarioEmpresaService.eliminar(registro.codigoUsuario, registro.codEmpPadre)
            .subscribe(res => {
              if (res.estado) {
                this.toastService.showSuccess("Se eliminó el registro correctamente", "Eliminado")

                this.consultar();
              } else {
                this.toastService.showError("No se pudo eliminar el registro", "Error")
              }
            });
        } catch (error) {
          this.toastService.showError("No se pudo conectar con el servidor", "Error");
        }
      }
    });
  }

  // Eventos
  consultar() {
    if(this.buscandoSubscription) this.buscandoSubscription.unsubscribe();

    this.loading = true;

    this.buscandoSubscription = this.usuarioEmpresaService
      .listarUsuariosByPage(
        this.texto, 
        this.fechaDesde.toDate().getTime(), 
        this.fechaHasta.toDate().getTime(), 
        this.page - 1,
        this.selectedPerfiles
      ).subscribe(
        (response: any) => {
          this.loading = false;
          this.listaUsuarios = response.usuarios;

          for (let usuario of this.listaUsuarios) {
            let cadenaPerfiles: string = usuario.perfiles;
            let perfiles: any[] = []
            for (let i = 0; i < cadenaPerfiles.length; i++) {
              perfiles.push({ idPerfil: cadenaPerfiles.substring(i, i + 1) });
            }

            usuario.listaUsuarioPerfil = perfiles;
          }

          this.data = this.listaUsuarios;
          this.count = response.size;
        },
        err => {
          this.loading = false;
          console.error("Error al obtener lista de usuarios: ", err);
        }
      );
  }

  descargarExcel() {
    this.loader.open();

    this.usuarioEmpresaService.excel(
      this.texto,
      this.fechaDesde.toDate().getTime(),
      this.fechaHasta.toDate().getTime()
    ).subscribe(
      response => {
        this.loader.close()

        if (response.body) {
          this.administracionUtilService.downloadDateFile(
            response.body,
            "",
            AdministracionUtilService.EXCEL_EXTENSION
          )
        } else {
          this.toastService.showError("No se obtuvo archivo", "Error")
        }
      },
      err => {
        this.loader.close()
        this.toastService.showError("Error de conexión", "Error")
        console.error("Error: ", err)
      }
    )
  }

  descargarCSV() {
    this.loader.open();

    this.usuarioEmpresaService.csv(
      this.texto,
      this.fechaDesde.toDate().getTime(),
      this.fechaHasta.toDate().getTime()
    ).subscribe(
      response => {
        this.loader.close()

        if (response.body) {
          this.administracionUtilService.downloadDateFile(
            response.body,
            "",
            AdministracionUtilService.CSV_EXTENSION
          )
        } else {
          this.toastService.showError("No se obtuvo archivo", "Error")
        }
      },
      err => {
        this.loader.close()
        this.toastService.showError("Error de conexión", "Error")
        console.error("Error: ", err)
      }
    )
  }

  filtrarPerfiles() {
    if (this.selectedPerfiles && this.selectedPerfiles.length > 0) {
      let data = this.data;
      this.data = data.filter(row => {
        let result : boolean = false;
        for(let perfil of row.listaUsuarioPerfil) {
          for(let perfilFiltro of this.selectedPerfiles) {
            if(perfil.idPerfil == perfilFiltro.descripcion.substring(0, 1)) {
              result = true;
              break;
            }
          }
        }
        return result;
      })

      this.count = this.data.length;
    }
  }

  startTour() {
    this.guia();
    this.TourGuideService.startTour();
  }

  guia() {
    const idioma = this.localStorage.getItem('idioma');
    this.TourGuideService.buttonTranslate(idioma);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].buscar}`, `${this.traduccion[idioma].desBuscar}`, '#buscar', 'bottom', 1);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].desde}`, `${this.traduccion[idioma].desDesde}`, '#desde', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].hasta}`, `${this.traduccion[idioma].desDesde}`, '#hasta', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].perfil}`, `${this.traduccion[idioma].desPerfil}`, '#perfil', 'left', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].consultar}`, `${this.traduccion[idioma].desConsultar}`, '#consultar', 'left', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].agregar}`, `${this.traduccion[idioma].desAgregar}`, '#agregar', 'left', 5);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].agrega}`, `${this.traduccion[idioma].desAgrega}`, '#agregar', 'left', 2);

    if (this.data.length > 0) {
      this.TourGuideService.añadirPasos(`${this.traduccion[idioma].modificar}`, `${this.traduccion[idioma].desModificar}`, '#modificar', 'left', 2);

      this.TourGuideService.añadirPasos(`${this.traduccion[idioma].clave}`, `${this.traduccion[idioma].desClave}`, '#clave', 'left', 2);

      this.TourGuideService.añadirPasos(`${this.traduccion[idioma].eliminar}`, `${this.traduccion[idioma].desEliminar}`, '#eliminar', 'left', 2);
    }
    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].excel}`, `${this.traduccion[idioma].desExcel}`, '#excel', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].csv}`, `${this.traduccion[idioma].desCSV}`, '#csv', 'bottom', 3);
  }
}
