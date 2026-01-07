import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { LocalStoreService } from 'app/shared/services/local-store.service';
import {language} from "app/shared/language/language.properties"

@Component({
  selector: 'app-empresa-popup',
  templateUrl: './empresa-popup.component.html',
  styleUrls: ['./empresa-popup.component.css'],
})
export class EmpresaPopupComponent implements OnInit {
  public itemForm: FormGroup;
  
  isNew : boolean;
  languages = language
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<EmpresaPopupComponent>,
    private fb: FormBuilder,    public translate: TranslateService,
    private localStorage: LocalStoreService
  ) {
    let idioma: string = localStorage.getItem('idioma');
    this.translate.use(idioma);
   }

  ngOnInit() {
    this.isNew = this.data.isNew;
    this.buildItemForm(this.data.payload)
  }

  buildItemForm(item) {
    this.itemForm = this.fb.group({
      ruc: [item.ruc || null, 
        [
          Validators.required, 
          Validators.min(10000000000),
          Validators.max(99999999999)
        ]
      ],
      razonSocial: [item.razonSocial || '', Validators.required],
      direccion: [item.direccion || ''],
      telefono: [item.telefono || ''],
      codigoEmpresa: [item.codigoEmpresa || ''],
      codigoEmpresaRef:[item.codigoEmpresaRef || 1]
    })
  }

  submit() {
  
    this.dialogRef.close(this.itemForm.value)
  }

}
