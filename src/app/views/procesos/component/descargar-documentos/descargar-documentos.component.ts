import { Component, OnInit, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-descargar-documentos',
  templateUrl: './descargar-documentos.component.html',
  styleUrls: ['./descargar-documentos.component.css']
})
export class DescargarDocumentosComponent implements OnInit {

  constructor(    @Inject(MAT_DIALOG_DATA) public data: any,
  public dialogRef: MatDialogRef<DescargarDocumentosComponent>,) { }

  ngOnInit(): void {
    this.dialogRef.updateSize("700px");
  }

  descargar(){
    this.dialogRef.close(this.data.descarga)
  }


  changeDescarga(e){
    this.data.descarga=e.checked
    //console.log(' changeDescarga',e)
  }

  close(){
    this.dialogRef.close(false)
  }

}
