import { Component, OnInit } from '@angular/core';
import { MatDialogRef, MatDialog } from '@angular/material/dialog';
import { AppLoaderService } from '../../../shared/services/app-loader/app-loader.service';
import { EmpresaPopupComponent } from '../empresa/empresa-popup/empresa-popup.component';
import { egretAnimations } from "../../../shared/animations/egret-animations";
import { EmpresaService } from 'app/services/softnet/empresa.service';
import { ToastService } from 'app/shared/services/toast-service';
import { AdministracionUtilService } from '../administracion-util.service';
import { EmpresaProveedorDeletePopup } from '../empresa-proveedor/empresa-proveedor-delete-popup/empresa-proveedor-delete-popup.component';
import { LocalStoreService } from 'app/shared/services/local-store.service';
import { TranslateService } from '@ngx-translate/core';
import {language} from "app/shared/language/language.properties";
import { TourGuideService } from "app/shared/services/tour-guide.service";
import { empresa } from 'app/shared/language/traducciones.properties';

@Component({
  selector: 'app-empresa',
  templateUrl: './empresa.component.html',
  styleUrls: ['./empresa.component.css'],
  animations: egretAnimations
})
export class EmpresaComponent implements OnInit {
  data: any[];
  temp: any[];
  languages = language
  razonSocial : string

  search: string
  traduccion = empresa;

  constructor(
    private dialog: MatDialog,
    private loader: AppLoaderService,
    private empresaService: EmpresaService,
    private toastService: ToastService,
    private administracionUtilService: AdministracionUtilService,
    private localStorage: LocalStoreService,
    public composeDialog: MatDialog,
    public translate: TranslateService,
    private TourGuideService:TourGuideService
  ) {
    let idioma: string = localStorage.getItem('idioma');
    this.translate.use(idioma);
  
  }

  ngOnInit() {
    const razonSocialGrupo = this.localStorage.getItem('razonSocialGrupo')
    if(razonSocialGrupo) this.razonSocial = razonSocialGrupo + ': '

    this.listar()
  
  }

  openPopUp(data: any = {}, isNew : boolean) {
    let title = isNew ? 'Registrar' : 'Modificar';
    
    let dialogRef: MatDialogRef<any> = this.dialog.open(EmpresaPopupComponent, {
      width: '469px',
      disableClose: true,
      data: { 
        title: title, 
        payload: data,
        isNew: isNew
      }
    })

    dialogRef.afterClosed()
      .subscribe(res => {
        if (res) {
          this.loader.open();
          if (isNew) {
            this.empresaService.insert(res).subscribe(
              response => {
                this.loader.close();
                if(response.estado) {
                  this.toastService.showSuccess(response.mensaje, "Éxito")
                  this.listar()
                } else {
                  this.toastService.showError(response.mensaje, "Error");
                }
              }, 
              err => {
                this.loader.close();
                this.toastService.showError("Error de conexión", "Error");
                console.error("Error: ", err);
              }
            )
          } else {
            this.empresaService.update(res).subscribe(
              response => {
                this.loader.close();
                if(response.estado) {
                  this.toastService.showSuccess(response.mensaje, "Éxito")
                  this.listar()
                } else {
                  this.toastService.showError(response.mensaje, "Error");
                }
              },
              err => {
                this.loader.close();
                this.toastService.showError("Error de conexión", "Error");
                console.error("Error al modificar empresa: ", err);
              }
            );
          }
        }
      })
  }

  openDeleteDialog(row) {
    const dialogRef = this.dialog.open(EmpresaProveedorDeletePopup, {
      width: '370px',
      disableClose: true,
      data: {
        payload: row
      }
    })

    dialogRef.afterClosed().subscribe(
      eliminar => {
        if(eliminar) {
          this.loader.open()

          this.empresaService.delete(row.codigoEmpresa)
          .subscribe(
            response => {
              this.loader.close()

              if(response.estado) {
                this.toastService.showSuccess(response.mensaje, "Éxito")
                this.listar();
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

  listar() {
    this.empresaService.listar().subscribe(res => {
      this.data = res;
      this.temp = res;
      this.updateFilter();
    });
  }

  updateFilter() {
    this.data = this.temp.filter(empresa => {
      let ruc: string = empresa.ruc.toString().toLowerCase();
      let razonSocial: string = empresa.razonSocial.toLowerCase();
      let telefono: string = empresa.telefono != null ? empresa.telefono : "";

      return ruc.search(this.search) > -1 
        || razonSocial.search(this.search) > -1
        || telefono.search(this.search) > -1;
    })
  }

  descargarExcel() {
    this.loader.open();

    this.empresaService.excel().subscribe(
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

    this.empresaService.csv().subscribe(
      response => {
        this.loader.close()

        if(response.body) {
          this.administracionUtilService.downloadDateFile(
            response.body, 
            "empresas", 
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
