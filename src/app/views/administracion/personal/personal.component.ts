import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import { UsuarioService } from 'app/services/softnet/usuario.service';
import { MatDialogRef } from '@angular/material/dialog';
import { PersonalPopupComponent } from './personal-popup/personal-popup.component';
import { AppLoaderService } from '../../../shared/services/app-loader/app-loader.service';
import { ToastService } from 'app/shared/services/toast-service';
import { UsuarioProveedorDeletePopupComponent } from '../usuario-proveedor/usuario-proveedor-delete-popup/usuario-proveedor-delete-popup.component';
import { AdministracionUtilService } from '../administracion-util.service';
import { Moment } from 'moment';
import * as moment from 'moment';

@Component({
  selector: 'app-personal',
  templateUrl: './personal.component.html',
  styleUrls: ['./personal.component.css']
})
export class PersonalComponent implements OnInit {
  page: number;
  count: number;
  texto: string;

  usuarios: any[];

  listaTipoEmpresa: any[]
  listaTipoDocumento: any[]
  
  temp : any[] = [];

  fechaDesde: Moment;
  fechaHasta: Moment;

  constructor(
    private usuarioService: UsuarioService,
    private dialog: MatDialog,
    private loader: AppLoaderService,
    private toastService: ToastService,
    private administracionUtilService: AdministracionUtilService,
    public composeDialog: MatDialog
  ) { }

  ngOnInit() {
    this.texto = "";
    this.page = 1;
    this.count = 0;

    this.fechaDesde = moment().subtract(2, 'years');
    this.fechaHasta = moment();

    this.listar();

    this.listaTipoEmpresa = [
      { id: 0, nombre: "Empresa" }, 
      { id: 1, nombre: "Externo" }, 
      { id: 2, nombre: "Ambos" }
    ]
  }

  listar() {
    this.usuarioService.listar(this.page - 1, this.texto).subscribe(res => {
      this.usuarios = res.data.content;
      this.temp = res.data.content;
      this.listaTipoDocumento = res.listaTipoDocumento
      this.count =res.data.totalElements;
    });
  }
  
  
  changePageTable(event) {
    this.page = event.page;
    this.listar();
  }


  openPopUp(data: any = {}, isNew : boolean) {
    let title = isNew ? 'Nuevo Usuario' : 'Actualizar Usuario';
    
    let dialogRef: MatDialogRef<any> = this.dialog.open(PersonalPopupComponent, {
      width: '469px',
      disableClose: true,
      data: {
        title: title,
        payload: data,
        isNew: isNew,
        listaTipoDocumento: this.listaTipoDocumento,
        listaTipoEmpresa: this.listaTipoEmpresa
      }
    });

    dialogRef.afterClosed()
      .subscribe(res => {
        if (res) {
          this.loader.open();

          if (isNew) {
            this.usuarioService.insert(res).subscribe(
              response => {
                this.loader.close();

                if (response != null && response.estado != null) {
                  if (response.estado) {
                    this.listar()
                    this.toastService.showSuccess(response.mensaje, "Éxito")
                  } else
                    this.toastService.showWarning(response.mensaje, "Advertencia")
                }
              },
              err => {
                this.loader.close();
                this.toastService.showError("Error de conexión", "Error");
                console.log('Error: ', err);
              }
            )
          } else {
            this.usuarioService.update(res).subscribe(
              d => {
                this.loader.close();

                if (d != null && d.estado != null) {
                  if (d.estado) {
                    this.listar()
                    this.toastService.showSuccess('', 'Se modificó con éxito')
                  } else
                    this.toastService.showWarning(d.mensaje, "Advertencia")
                }
              },
              err => {
                this.loader.close();

                this.toastService.showError("Error de conexión", "Error");
                console.log("Error: ", err);
              }
            )
          }
        }
      })
  }

  openDeleteDialog(registro) {
    let dialogRef: MatDialogRef<any> = this.dialog.open(UsuarioProveedorDeletePopupComponent,
      {
        width: '370px',
        disableClose: true
      });

    dialogRef.afterClosed().subscribe(eliminar => {
      if (eliminar) {
        try {
          this.usuarioService.delete(registro.codigoUsuario)
            .subscribe(res => {
              if (res.estado) {
                this.listar();
                this.toastService.showSuccess(res.mensaje, "Éxito")
              } else {
                this.toastService.showError(res.mensaje, "Error")
              }
            });
        } catch (error) {
          this.toastService.showError("No se pudo conectar con el servidor", "Error");
        }
      }
    });
  }

  updateFilter(event) {
    this.texto = event.target.value.toLowerCase();
    this.page = 1;

    this.usuarios = this.temp.filter(usuario => {
      let documentoIdentidad: string = usuario.documentoIdentidad.toLowerCase();
      let nombres: string = usuario.nombres.toLowerCase();
      let apellidos: string = usuario.apellido ? usuario.apellidos.toLowerCase() : "";

      return documentoIdentidad.search(this.texto) > -1 
        || nombres.search(this.texto) > -1
        || apellidos.search(this.texto) > -1;
    })
  }

  descargarExcel() {
    this.loader.open();

    this.usuarioService.excel(this.texto).subscribe(
      response => {
        this.loader.close()

        if(response.body) {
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

    this.usuarioService.csv(this.texto).subscribe(
      response => {
        this.loader.close()

        if(response.body) {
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


  getCellClass({ row, column, value }): any {
    return {
      'is-female': value === 'female'
    };
  }
  
}
