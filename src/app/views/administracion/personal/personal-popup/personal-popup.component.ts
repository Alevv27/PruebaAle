import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';


@Component({
  selector: 'app-personal-popup',
  templateUrl: './personal-popup.component.html',
  styleUrls: ['./personal-popup.component.css']
})
export class PersonalPopupComponent implements OnInit {
  listaTipoDocumento:any[]
  listaTipoEmpresa:any[]

  public itemForm: FormGroup;
  
  isNew: boolean;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<PersonalPopupComponent>,
    private fb: FormBuilder
  ) { }

  ngOnInit() {
    this.isNew = this.data.isNew;
    this.listaTipoDocumento = this.data.listaTipoDocumento;
    this.listaTipoEmpresa = this.data.listaTipoEmpresa
    
    this.buildItemForm(this.data.payload)
  }

  buildItemForm(item) {
    this.itemForm = this.fb.group({
      codigoUsuario:[item.codigoUsuario || ''],
      idTipoDocumento: [item.idTipoDocumento || '', Validators.required],
      documentoIdentidad: [item.documentoIdentidad || ''],
      nombres: [item.nombres || ''],
      apellidos: [item.apellidos || ''],
      telefono: [item.telefono || ''],
      tipoEmpresa:[item.tipoEmpresa]||0
    })
  }

  submit() {
    this.dialogRef.close(this.itemForm.value)
  }

}
