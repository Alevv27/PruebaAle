import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import {language} from "app/shared/language/language.properties"
import { TranslateService } from '@ngx-translate/core';
import { LocalStoreService } from 'app/shared/services/local-store.service';
@Component({
  selector: 'app-parametros-popup',
  templateUrl: './parametros-popup.component.html',
  styleUrls: ['./parametros-popup.component.css']
})
export class ParametrosPopupComponent implements OnInit {
  public itemForm: FormGroup;
  languages = language
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<ParametrosPopupComponent>,
    private fb: FormBuilder,
    public translate: TranslateService,
    private localStorage: LocalStoreService
  ) { 
    let idioma: string = localStorage.getItem('idioma');
    this.translate.use(idioma);
  }

  ngOnInit() {
    this.buildItemForm(this.data.payload)
  }

  buildItemForm(item) {
    this.itemForm = this.fb.group({
      codigoParametro:[item.codigoParametro],
      codigoGrupo: [item.codigoGrupo || '', Validators.required],
      codigo: [item.codigo || ''],
      nombreGrupo: [item.nombreGrupo || ''],
      valor: [item.valor || ''],
      descripcion: [item.descripcion || '']
    })
  }

  submit() {
    this.dialogRef.close(this.itemForm.value)
  }

}
