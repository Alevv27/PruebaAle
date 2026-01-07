import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MatDialogRef, MatDialog } from '@angular/material/dialog';
import { AppLoaderService } from '../../../shared/services/app-loader/app-loader.service';
import { EmpresaProveedorPopupComponent } from '../empresa-proveedor/empresa-proveedor-popup/empresa-proveedor-popup.component';
import { egretAnimations } from "../../../shared/animations/egret-animations";
import { ClienteService } from 'app/services/softnet/cliente.service';
import { ToastService } from 'app/shared/services/toast-service';
import { EmpresaProveedorDeletePopup } from './empresa-proveedor-delete-popup/empresa-proveedor-delete-popup.component';
import { AdministracionUtilService } from '../administracion-util.service';
import { LocalStoreService } from 'app/shared/services/local-store.service';
import { TranslateService } from '@ngx-translate/core';
import {language} from "app/shared/language/language.properties";
import { TourGuideService } from "app/shared/services/tour-guide.service";
import { empresaProveedor } from 'app/shared/language/traducciones.properties';

@Component({
  selector: 'app-empresa-proveedor',
  templateUrl: './empresa-proveedor.component.html',
  styleUrls: ['./empresa-proveedor.component.css'],
  animations: egretAnimations
})
export class EmpresaProveedorComponent implements OnInit {
  languages = language

  data: any[];
  temp: any[];

  texto: string;
  razonSocial : string
  traduccion = empresaProveedor

  constructor(
    private dialog: MatDialog,
    private loader: AppLoaderService,
    private toastService: ToastService,
    private clienteService: ClienteService,
    private administracionUtilService: AdministracionUtilService,
    private localStorage: LocalStoreService,
    public translate: TranslateService,
    public composeDialog: MatDialog,
    public TourGuideService: TourGuideService
  ) {}

  ngOnInit() {
    const razonSocialGrupo = this.localStorage.getItem('razonSocialGrupo')
    if(razonSocialGrupo) this.razonSocial = razonSocialGrupo + ': '
    
    this.listar()
  }

  openPopUp(data: any = {}, isNew?) {
    let title = isNew ? 'Registrar' : 'Actualizar';
    
    let dialogRef: MatDialogRef<any> = this.dialog.open(EmpresaProveedorPopupComponent, {
      width: '469px',
      disableClose: true,
      data: { 
        title: title, 
        payload: data,
        isNew: isNew
      }
    })

    dialogRef.afterClosed()
      .subscribe(
        res => {
          if (res) this.listar()
        })
  }

  listar() {
    this.clienteService.listar().subscribe(res => {
      this.data = res;
      this.temp = res;
      this.updateFilter();
    });
  }

  openDeleteDialog(empresaExterna) {
    let dialogRef = this.dialog.open(EmpresaProveedorDeletePopup, {
      width: '500px',
      disableClose: true,
      data: {
        payload: empresaExterna
      }
    })

    dialogRef.afterClosed().subscribe(
      eliminar => {
        if(eliminar) {
          this.loader.open();  

          this.clienteService.delete(empresaExterna.codigoEmpresa).subscribe(
            response => {
              this.loader.close()

              if(response.estado) {
                this.listar()
                this.toastService.showSuccess(response.mensaje, "Éxito")
              } else {
                this.toastService.showError(response.mensaje, "Error")
              }
            }, 
            err => {
              this.loader.close()
              this.toastService.showError("Error de conexión", "Error")
              console.log("Error de conexion: ", err)
            }
          )
        }
      }
    )
  }

  updateFilter() {
    this.data = this.temp.filter(empresa => {
      let ruc: string = empresa.ruc.toString().toLowerCase();
      let razonSocial: string = empresa.razonSocial.toLowerCase();
      let telefono: string = empresa.telefono != null ? empresa.telefono : "";

      return ruc.search(this.texto) > -1 
        || razonSocial.search(this.texto) > -1
        || telefono.search(this.texto) > -1;
    })
  }

  descargarExcel() {
    this.loader.open();

    this.clienteService.excel(this.texto).subscribe(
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

    this.clienteService.csv(this.texto).subscribe(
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

  startTour() {
    this.guia();
    this.TourGuideService.startTour();
  }

  guia() {
    const idioma = this.localStorage.getItem('idioma');
    this.TourGuideService.buttonTranslate(idioma);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].buscar}`, `${this.traduccion[idioma].desBuscar}`, '#buscar', 'bottom', 1);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].agregar}`, `${this.traduccion[idioma].desAgregar}`, '#agregar', 'left', 2);

    if (this.data.length > 0) {
      this.TourGuideService.añadirPasos(`${this.traduccion[idioma].modificar}`, `${this.traduccion[idioma].desModificar}`, '#modificar', 'left', 2);

      this.TourGuideService.añadirPasos(`${this.traduccion[idioma].eliminar}`, `${this.traduccion[idioma].desEliminar}`, '#eliminar', 'left', 2);
    }
    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].excel}`, `${this.traduccion[idioma].desExcel}`, '#excel', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].csv}`, `${this.traduccion[idioma].desCSV}`, '#csv', 'bottom', 3);
  }

}
