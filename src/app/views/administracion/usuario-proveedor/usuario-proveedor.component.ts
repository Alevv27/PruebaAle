import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MatDialogRef, MatDialog } from '@angular/material/dialog';
import { AppLoaderService } from '../../../shared/services/app-loader/app-loader.service';
import { egretAnimations } from "../../../shared/animations/egret-animations";
import { MessageDialog } from 'app/shared/message-dialog/message-dialog.component';
import { UsuarioClienteService } from 'app/services/softnet/usuario-cliente.service';
import { UsuarioProveedorPopupComponent } from './usuario-proveedor-popup/usuario-proveedor-popup.component';
import { ToastService } from 'app/shared/services/toast-service';
import { UsuarioProveedorDeletePopupComponent } from './usuario-proveedor-delete-popup/usuario-proveedor-delete-popup.component';
import { Moment } from 'moment';
import * as moment from 'moment';
import { LocalStoreService } from 'app/shared/services/local-store.service';
import { DownloadUtil } from 'app/shared/util/download-util';
import { Subscription } from 'rxjs';
import {language} from "app/shared/language/language.properties"
import { TranslateService } from '@ngx-translate/core';
import { TourGuideService } from "app/shared/services/tour-guide.service";
import { usuarioProveedor } from 'app/shared/language/traducciones.properties';

@Component({
  selector: 'app-usuario-proveedor',
  templateUrl: './usuario-proveedor.component.html',
  styleUrls: ['./usuario-proveedor.component.css', '../administracion.comun.css'],
  animations: egretAnimations
})
export class UsuarioProveedorComponent implements OnInit {
  data: any[];
  temp: any[];

  listaUsuarios: any[];
  listaPerfil: any[];
  listaEmpresa: any[];

  razonSocial: string

  texto: string;
  selectedPerfiles: any[];

  page: number;
  count: number;

  fechaDesde: Moment;
  fechaHasta: Moment;
  languages = language
  buscadoSubscription: Subscription;
  traduccion = usuarioProveedor;

  constructor(
    private usuarioClienteService: UsuarioClienteService,
    private dialog: MatDialog,
    private loader: AppLoaderService,
    private toastService: ToastService,
    private localStorage: LocalStoreService,
    public composeDialog: MatDialog,
    public translate: TranslateService,
    public TourGuideService: TourGuideService
  ) {
    let idioma: string = localStorage.getItem('idioma');
    this.translate.use(idioma);
   }

  ngOnInit() {
    const razonSocialGrupo = this.localStorage.getItem('razonSocialGrupo')
    if(razonSocialGrupo) this.razonSocial = razonSocialGrupo + ': '
    
    this.texto = "";
    this.selectedPerfiles = [];

    this.page = 1;
    this.count = 10;

    this.fechaDesde = moment().subtract(5, 'days')
    this.fechaHasta = moment()

    this.obtenerDatosIniciales()
    this.consultar()
  }

  obtenerDatosIniciales() {
    this.usuarioClienteService.listar().subscribe(res => {
      this.listaPerfil = res.listaPerfil;
      this.listaEmpresa = res.listaEmpresa;
    });
  }

  updateFilter() {
    this.page = 1;
    this.consultar();
  }

  consultar() {
    if (this.buscadoSubscription) this.buscadoSubscription.unsubscribe();

    this.buscadoSubscription = this.usuarioClienteService
      .listarUsuarioPerfilEmpresa(
        encodeURIComponent(this.texto),
        this.fechaDesde.toDate().getTime(),
        this.fechaHasta.toDate().getTime(),
        this.page - 1,
        this.selectedPerfiles
      ).subscribe(
        response => {
          this.listaUsuarios = response.usuarios;

          for (let usuario of this.listaUsuarios) {
            let indices: string[] = [];

            for (let i = 0; i < usuario.perfiles.length; i++)
              indices.push(usuario.perfiles.charAt(i))

            usuario.listaUsuarioPerfil = indices;
          }

          this.data = this.listaUsuarios;
          this.count = response.size;
        }, err => {
          console.error("Error al obtener usuarios externos: ", err);
        }
      )
  }

  changePageTable(event) {
    this.page = event.page;
    this.consultar();
  }

  openPopUp(data: any = {}, isNew?) {
    let title = isNew ? 'Asociar Usuario' : 'Actualizar Relacion';
    let dialogRef: MatDialogRef<any> = this.dialog.open(UsuarioProveedorPopupComponent, {
      width: '520px',
      disableClose: true,
      data: {
        title: title,
        payload: data,
        listaEmpresa: this.listaEmpresa,
        listaUsuario: this.listaUsuarios,
        listaPerfil: this.listaPerfil,
        accion: isNew
      }
    })

    dialogRef.afterClosed()
      .subscribe(res => {
        if (res) {
          this.loader.open();
          if (isNew) {
            this.usuarioClienteService.updateUsuarioExterno(res).subscribe(
              r => {
                this.loader.close();

                if (r.estado) {
                  this.consultar()
                  this.toastService.showSuccess(r.mensaje, 'Éxito');
                } else this.toastService.showError(r.mensaje, 'Advertencia');
              },
              err => {
                this.loader.close()
                this.toastService.showError("Error de conexión", "Error")
                console.error("Error: ", err)
              }
            );
          } else {
            this.usuarioClienteService.modificarUsuarioExterno(res).subscribe(
              r => {
                this.loader.close();

                if (r.estado) {
                  this.consultar()
                  this.toastService.showSuccess(r.mensaje, 'Éxito');
                } else this.toastService.showError(r.mensaje, 'Advertencia');
              },
              err => {
                this.loader.close()
                this.toastService.showError("Error de conexión", "Error")
                console.error("Error: ", err)
              }
            )
          }

        }
      })
  }

  openDialogKey(data: any) {
    const dialogRef = this.dialog.open(MessageDialog, {
      width: '450px',
      disableClose: true,
      data: {
        titulo: 'Envío de Contraseña',
        contenido: 'Se enviará una notificación a ' + data.nombreUsuario
          + ' mediante el correo ' + data.correo + ' con información de su contraseña para el acceso al sistema',
        payload: data
      }
    });

    dialogRef.afterClosed().subscribe(
      enviarClave => {
        if (enviarClave) {
          this.loader.open()
          this.usuarioClienteService.enviarClave(
            data.codigoUsuario,
            data.codEmpPadre,
            data.correo
          ).subscribe(
            response => {
              this.loader.close()
              if (response.estado) {
                this.toastService.showSuccess(response.mensaje, "Éxito")
              } else
                this.toastService.showError(response.mensaje, "Error")
            },
            err => {
              this.loader.close()
              this.toastService.showError("Error de conexión", "Error")
              console.error("Error: ", err)
            }
          )
        }
      }
    )
  }

  openDeleteDialog(usuarioPerfilEmpresa: any) {
    let dialogRef: MatDialogRef<any> = this.dialog.open(UsuarioProveedorDeletePopupComponent, {
      width: '370px',
      disableClose: true,
      data: { registro: usuarioPerfilEmpresa }
    });

    dialogRef.afterClosed().subscribe(res => {
      if (res) {
        this.usuarioClienteService.eliminarUsuarioExterno(usuarioPerfilEmpresa.codigoUsuario,
          usuarioPerfilEmpresa.codEmpPadre).subscribe(
            response => {
              this.loader.close()
              if (response.estado) {
                this.consultar();
                this.toastService.showSuccess(response.mensaje, "Éxito");
              } else {
                this.toastService.showError(response.mensaje, "Error");
              }
            },
            err => {
              this.loader.close()
              this.toastService.showError("Error de conexión", "Error")
              console.error("Error: ", err)
            }
          );
      }
    });
  }

  descargarExcel() {
    this.loader.open()

    this.usuarioClienteService.excel(
      this.fechaDesde.toDate().getTime(),
      this.fechaHasta.toDate().getTime())
      .subscribe(
        response => {
          this.loader.close()
          if (response.body) {
            DownloadUtil.downloadDateFile(
              response.body,
              "",
              DownloadUtil.EXCEL_EXTENSION
            )
          } else
            this.toastService.showError("No se pudo descargar el archivo correctamente", "Error")
        },
        err => {
          this.loader.close()
          this.toastService.showError("Error de conexión", "Error")
          console.error("Error al obtener excel: ", err);
        }
      )
  }

  descargarCSV() {
    this.loader.open()

    this.usuarioClienteService.csv(
      this.fechaDesde.toDate().getTime(),
      this.fechaHasta.toDate().getTime()
    ).subscribe(
      response => {
        this.loader.close();
        if (response.body) {
          DownloadUtil.downloadDateFile(response.body,
            "",
            DownloadUtil.CSV_EXTENSION
          )
        } else
          this.toastService.showError("No se pudo descargar el archivo correctamente", "Error")
      }, err => {
        this.loader.close()

        this.toastService.showError("Error de conexión", "Error")
        console.error("Error al obtener csv: ", err);
      }
    )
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

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].hasta}`, `${this.traduccion[idioma].desHasta}`, '#hasta', 'bottom', 2);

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
