import { Component, Inject, OnInit }                from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { UsuarioService } from 'app/services/softnet/usuario.service';
import { UsuarioComentarioService } from 'app/services/softnet/usuario-comentario.service';
import { UsuarioComentario } from 'app/shared/models/usuario-comentario';
import { Validators, FormGroup, FormControl } from '@angular/forms';
import { ToastService } from 'app/shared/services/toast-service';
import { ConfirmPopupComponent } from 'app/views/utils/confirm-popup/confirm-popup.component';
import { language } from 'app/shared/language/language.properties';

@Component({
  selector    : 'app-comentarios',
  templateUrl : './comentarios.component.html',
  styleUrls   : ['./comentarios.component.css']
})

export class ComentariosComponent implements OnInit {
  maxChar=200;
  languages=language;
  editing=false;
  comentarioForm: FormGroup;
  usuarioComentario = new UsuarioComentario();
  habilitarNuevoComentario : boolean = true;
  comentarios : any[] = [];
  comentarioInicial : string = '';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef                    : MatDialogRef<ComentariosComponent>,
    private  usuarioComentarioService : UsuarioComentarioService,
    private usuarioService  : UsuarioService,
    private toastService: ToastService,
    private matDialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.buildItemForm();

    this.usuarioService.getUsuarioDatos().subscribe(usuario =>{
      this.usuarioComentario.codigoDocumento = this.data.codDocumento;
      this.usuarioComentario.codigoNotificacion = this.data.codNotificacion;
      this.usuarioComentario.codigoUsuario = usuario.dato.codigoUsuario;      
      this.usuarioComentarioService.getComentarios(this.data.codNotificacion,this.data.marcarLectura).subscribe(res => {
        if(res.estado){
          this.comentarios = res.lista;
          if (this.comentarios.find( comentario => comentario.codigoUsuario == this.usuarioComentario.codigoUsuario) != null ){
            this.habilitarNuevoComentario = false;  
          }
        }
      })
     
    });
  }

  close() {
    this.dialogRef.close({actualizar:true});
  }


  public guardarComentario() {
    this.usuarioComentario.comentario = this.comentarioForm.controls['comentario'].value;
    if (this.usuarioComentario.comentario != null) {
      this.usuarioComentarioService.guardarComentario(this.usuarioComentario).subscribe(
        response => {
          
          if(response.estado) {
            this.toastService.showSuccess("Se agrego el comentario exitosamente")
            this.usuarioComentarioService.getComentarios(this.data.codNotificacion,this.data.marcarLectura).subscribe(res => {
              if (res.estado) {                
                this.comentarios = res.lista;
                this.limpiarCampos();
              }
            }, err => {
              console.error('Error al listando comentarios', err);
            })
          } else {
            this.toastService.showError("Error agregando comentario.");
          }
        }, err => {
          console.error('Error al agregar comentario', err);
        })
    } else {
      this.toastService.showWarning("Debe ingresar comentario");
    }
  }

  public actualizarComentario(uComentario: UsuarioComentario) {
    this.usuarioComentarioService.actualizarComentario(uComentario).subscribe(response => {
      if (response.estado) {
        this.toastService.showSuccess("Se actualizó el comentario exitosamente.")
        this.usuarioComentarioService.getComentarios(this.data.codNotificacion,this.data.marcarLectura).subscribe(res => {
          if (res.estado) {
            this.comentarios = res.lista;
            if (this.comentarios.find(comentario => comentario.codigoUsuario == this.usuarioComentario.codigoUsuario) != null) {
              this.habilitarNuevoComentario = false;
            }
          }
        }, err => {
          console.error('Error al listando comentarios', err);
        })
      } else {
        this.toastService.showError("Error actualizando comentario.");
      }
    }, err => {
      console.error('Error al agregar comentario', err);
    })
  }

  quitarComentario(id) {
    const matDialogRef: MatDialogRef<any> = this.matDialog.open(
        ConfirmPopupComponent,
        {
            data: {
                title: "Eliminar Comentario",
                mensaje:"¿Está seguro que desea quitar el comentario?",
                confirmLabel: 'Eliminar',
            },
        }
    );
    matDialogRef.afterClosed().subscribe((eliminar) => {
        if (eliminar) {
          this.eliminarComentario(id);
        }
    });
  }

  eliminarComentario(id: number) {
    this.usuarioComentarioService.eliminarComentario(id).subscribe(response => {
      if (response.estado) {
        this.toastService.showSuccess("Se eliminó el comentario exitosamente.")
        this.usuarioComentarioService.getComentarios(this.data.codNotificacion,this.data.marcarLectura).subscribe(res => {
          if (res.estado) {
            this.comentarios = res.lista;
            if (this.comentarios.find(comentario => comentario.codigoUsuario == this.usuarioComentario.codigoUsuario) == null) {
              this.habilitarNuevoComentario = true;
            }
          }
        })
      } else {
        this.toastService.showError("Error eliminando comentario.");
      }
    })
  }

  public editarComentario(index){  
    document.getElementById("inputComent"+index).removeAttribute('disabled');
    this.comentarioInicial = this.comentarios[index].comentario;
    this.editing=true;
  }


  terminarEdicion(index){
    document.getElementById("inputComent"+index).setAttribute("disabled","");
    if (this.comentarios[index].comentario.length == 0) { 
      this.comentarios[index].comentario = this.comentarioInicial;
      return; }
    if (this.comentarios[index].comentario === this.comentarioInicial) { return; }
    this.comentarioInicial = '';
    this.editing=false;
    this.actualizarComentario(this.comentarios[index]);
  }


  
  cancelarEdicion(index){
    this.usuarioComentarioService.getComentarioID(this.comentarios[index].codigoComentario).subscribe((res) => { 
    document.getElementById("inputComent"+index).setAttribute("disabled",""); 
    this.comentarios[index].comentario= res.usuarioComent.comentario;
    this.editing=false;
    });


  }

  buildItemForm() {
    this.comentarioForm = new FormGroup({
      comentario: new FormControl(null, Validators.required)
    })
  }

  limpiarCampos(){
    this.usuarioComentario.comentario ='';
    this.habilitarNuevoComentario = false;
    this.comentarioForm.reset();
    this.comentarioForm.controls['comentario'].setErrors(null);
  }
}
