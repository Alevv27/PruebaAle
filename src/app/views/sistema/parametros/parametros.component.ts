import { Component, OnInit } from '@angular/core';
import { MatDialogRef, MatDialog } from '@angular/material/dialog';
import { AppLoaderService } from '../../../shared/services/app-loader/app-loader.service';
import { ParametrosPopupComponent } from '../parametros/parametros-popup/parametros-popup.component';
import { Observable, Subject, Subscription } from 'rxjs';
import { egretAnimations } from "../../../shared/animations/egret-animations";
import { ParametroService } from 'app/services/softnet/parametro.service';
import { ToastService } from 'app/shared/services/toast-service';
import { language } from "app/shared/language/language.properties"

@Component({
  selector: 'app-parametros',
  templateUrl: './parametros.component.html',
  animations: egretAnimations
})
export class ParametrosComponent implements OnInit {
  languages = language

  items: any[];
  page: number;
  totalPage: number;
  perPage: number;
  temp = [];
  data: any[];
  getItemSub: Subscription;
  
  text: string
  
  grupos: any[]
  todoGrupo: any
  selectedGrupo: any

  tipoProcesos: any[]
  todoProceso: any
  ningunProceso: any
  selectedTipoProceso: any

  constructor(
    private dialog: MatDialog,
    private parametroService: ParametroService,
    private toastService: ToastService,
    private loader: AppLoaderService,
  ) {}

  ngOnInit() {
    this.todoGrupo = {codGrupo: 0, descripcion: "TODOS"}
    this.todoProceso = {tipoProceso: 0, grupo: {razonSocial: "TODOS"}}
    this.ningunProceso = {tipoProceso: -1, grupo: {razonSocial: "NINGUNO"}}

    this.listar().subscribe();
    this.obtenerParametros();
  }

  ngOnDestroy() {
    if (this.getItemSub) {
      this.getItemSub.unsubscribe()
    }
  }

  openPopUp(data: any = {}, isNew?) {
    let title = isNew ? 'Add new member' : 'Modificar Parametro';
    let dialogRef: MatDialogRef<any> = this.dialog.open(ParametrosPopupComponent, {
      width: '720px',
      disableClose: true,
      data: { title: title, payload: data }
    })
    dialogRef.afterClosed()
      .subscribe(res => {
        if(res) {
          this.loader.open();

          if(!isNew) {
            this.parametroService.update(res).subscribe(
              data => {
                this.items = data;
                this.loader.close();
                
                if(data.estado) {
                  this.listar()
                  this.toastService.showSuccess(data.mensaje, 'Éxito');
                }
              },
              err => {
                this.toastService.showError('Error de conexión', 'Error');
                console.log('Error: ', err);
              }
            )
          }
        }
      })
  }
  
  listar() : Observable<any> {
    let s = new Subject();
    
    this.parametroService.listar().subscribe(res => {
      this.data = res;
      this.temp = res;
      s.next();
    });

    return s;
  }
  
  updateFilter() {
    this.data = this.temp.filter(parametro => {
      let text = this.text?.toLowerCase();
      
      let descripcion : string = parametro.descripcion || "";
      let grupo : string = parametro.nombreGrupo || "";
      let valor : string = parametro.valor || "";

      descripcion = descripcion.toLowerCase();
      grupo = grupo.toLowerCase();
      valor = valor.toLowerCase();

      return (this.selectedGrupo?.codGrupo == 0 || this.selectedGrupo?.codGrupo == parametro.codigoGrupo) && (descripcion.search(text) > -1 
        || grupo.search(text) > -1
        || valor.search(text) > -1);
    })
  }

  sincronizar() {
    this.startRotar();

    this.parametroService.sincronizar().subscribe(
      response => {
        this.stopRotar();

        if(response.estado) {
          this.toastService.showSuccess(response.mensaje, 'Éxito');
          this.listar().subscribe(r => {this.updateFilter();});
        } else {
          this.toastService.showError(response.mensaje, 'Error');
        }
      },
      err => {
        this.stopRotar();

        console.log('Error al sincronizar: ', err);
        this.toastService.showError('No se pudo conectar con el servidor', 'Error');
      }
    );
  }
  
  imagerotation: number;
  interval: any;

  private startRotar() {
    if(!this.imagerotation) this.imagerotation = 0;
    this.interval = setInterval(() => {
      this.imagerotation += 10;
    }, 30);
  }

  private stopRotar() {
    clearInterval(this.interval);
    this.imagerotation = 0;
  }

  obtenerParametros() {
    this.parametroService.listarGrupos().subscribe(
      r => {
        this.grupos = [this.todoGrupo];
        this.grupos.push(...r);
        this.selectedGrupo = this.grupos[0]
      }, err => {}
    )

    this.parametroService.listarTipoProceso().subscribe(
      r => {
        this.tipoProcesos = [this.todoProceso, this.ningunProceso];
        this.tipoProcesos.push(...r)
        this.selectedTipoProceso = this.tipoProcesos[0]
      }, err => {}
    )
  }

}