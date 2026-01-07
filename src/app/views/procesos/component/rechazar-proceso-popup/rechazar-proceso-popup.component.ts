import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-rechazar-proceso-popup',
  templateUrl: './rechazar-proceso-popup.component.html',
  styleUrls: ['./rechazar-proceso-popup.component.css']
})
export class RechazarProcesoPopupComponent implements OnInit {

  public itemForm: FormGroup;
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<RechazarProcesoPopupComponent>,
    private fb: FormBuilder,
  ) { }

  ngOnInit() {
    this.buildItemForm(this.data.payload)
  }
  buildItemForm(item) {
    this.itemForm = this.fb.group({
  
      texto: [item.texto || '']
    })
  }

  submit() {
  
    this.dialogRef.close(this.itemForm.value)
  }

}
