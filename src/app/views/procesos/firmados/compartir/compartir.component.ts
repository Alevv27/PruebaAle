import { Component, Inject, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { NotificacionService } from 'app/services/softnet/notificacion.service';
import { AppConfirmService } from 'app/shared/services/app-confirm/app-confirm.service';
import { ToastService } from 'app/shared/services/toast-service';
import {MatChipInputEvent} from '@angular/material/chips';
import {COMMA, ENTER} from '@angular/cdk/keycodes';
import { PortalFirmaService } from 'app/services/softnet/portal-firma.service';
import { AppLoaderService } from 'app/shared/services/app-loader/app-loader.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { language } from "app/shared/language/language.properties"



@Component({
  selector: 'app-compartir',
  templateUrl: './compartir.component.html',
  styleUrls: ['./compartir.component.css']
})
export class CompartirComponent implements OnInit {
  itemForm: FormGroup;

  listaDocumentos: any; //documentos del proceso

  correosDocumentos;

  removable = true;
  addOnBlur = true;
  readonly separatorKeysCodes: number[] = [ENTER, COMMA];
 
  languages = language
  maxChar=300;
  isPortalFirmas=false;

  constructor(@Inject(MAT_DIALOG_DATA) public data: any, 
              private loader: AppLoaderService,
              public dialogRef: MatDialogRef<CompartirComponent>,
              private toastService: ToastService,
              public notificacionService: NotificacionService,
              private dialog: MatDialog,
              public appConfirmService: AppConfirmService,
              public portalFirmaService: PortalFirmaService,
              private fb: FormBuilder 
              ) { }

  ngOnInit(): void {

    this.correosDocumentos = {
      codDocumentos: [],
      correos: [],
      mensaje: ''
    };

    this.buildItemForm();
    if (this.data.isPF) {
      this.logicaDocumentosFirmadosPF(this.data);
    } else {
      this.notificacionService.verDetalle(this.data.codigoNotificacion).subscribe((res) => {
        this.listaDocumentos = res.documentos;
      });
    }
  }





    enviarCompartir() {
      this.correosDocumentos.mensaje = this.itemForm.value.mensaje;
      if(this.correosDocumentos.codDocumentos.length == 0 && this.correosDocumentos.correos.length == 0 ){
        this.toastService.showInfo("Seleccione un archivo y e ingrese al menos un correo destinatario.","Atencion")
      } else{
        if (this.correosDocumentos.codDocumentos.length > 0){
          if(this.correosDocumentos.correos.length > 0){
            this.loader.open();
            this.portalFirmaService.compartirDocumentos(this.correosDocumentos).subscribe(
              (response) => {
                this.loader.close();
                if (response.estado) {
                  this.toastService.showSuccess("Se compartió los documentos", "Éxito");
                  this.close();
                } else this.toastService.showError("No se compartió los documentos", "Error");
              },
              (error) => {
                console.log(error);
              })
          }else{
            this.toastService.showWarning("Debe Escribir al menos un correo","Atencion");
          }
        }else{
          this.toastService.showInfo("Debe seleccionar un documento","Atencion");
        }}    
    }

    close(){
      this.dialogRef.close();
    }

    cancelar(){
      this.appConfirmService.confirm({title: "Cancelar", message: '¿Esta seguro de cancelar?'})
      .subscribe(res => {
        if (res) {
          this.close();
        }
      })
    }
 
  

  addCorreo(event: MatChipInputEvent): void {
    const input = event.input;
    const value = event.value;
    if ((value || '').trim()) {
      let nuevoCorreo = value.trim();
      if (this.correosDocumentos.correos.length<5){
        if (!this.verificarCorreoRepetido(nuevoCorreo)){
          if (this.validateEmail(nuevoCorreo)) {
            this.correosDocumentos.correos.push(nuevoCorreo);
          }else{
            this.toastService.showWarning( event.value +" no es valido como correo.","Atencion");
          }
        }else{
          this.toastService.showWarning( event.value +" se encuentra agregado.");
        }
      }
    }
    if (input) {
      input.value = '';
    }
  }

  removeCorreo(correo): void {
    const index = this.correosDocumentos.correos.indexOf(correo);
    if (index >= 0) {
      this.correosDocumentos.correos.splice(index, 1);
    }
  }

  verificarCorreoRepetido(correo): boolean {
    if (this.correosDocumentos.correos.find( celda => celda == correo) == null ){
      return false;
    }
    return true;
  }

  addCodigoDocumento(codigo){
    if (this.correosDocumentos.codDocumentos.find( celda => celda == codigo) == null ){
      this.correosDocumentos.codDocumentos.push(codigo);
    } else {
      const index = this.correosDocumentos.codDocumentos.indexOf(codigo);
      if (index >= 0) {
        this.correosDocumentos.codDocumentos.splice(index, 1);
      }
    }
  }

  logicaDocumentosFirmadosPF(data){
    let lista = [];
    let doc={
      "cod_documento":data.codArchivoPrincipal,
      "nombre_documento":data.archivoPrincipal, 
    }
    lista.push(doc);
    this.listaDocumentos=lista;
    this.correosDocumentos.codDocumentos.push(data.codArchivoPrincipal);
    this.isPortalFirmas=data.isPF;
  }

  private buildItemForm() {
    this.itemForm = this.fb.group({
      correos: ['', [Validators.email, Validators.required]],
      mensaje: ['', [Validators.maxLength(300)]]
    })
  }

  private validateEmail(email) {
    var EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&’*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;
      return EMAIL_REGEX.test(String(email).toLowerCase());
  }

}
