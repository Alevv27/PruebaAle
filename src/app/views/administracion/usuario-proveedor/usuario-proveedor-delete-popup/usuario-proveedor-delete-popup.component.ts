import { Component, OnInit } from "@angular/core";
import { MatDialogRef } from "@angular/material/dialog";

@Component({
  selector: 'app-usuario-proveedor-delete-popup',
  templateUrl: './usuario-proveedor-delete-popup.component.html',
  styleUrls: ['./usuario-proveedor-delete-popup.component.css']
})
export class UsuarioProveedorDeletePopupComponent implements OnInit {

  constructor(
    public dialogRef: MatDialogRef<UsuarioProveedorDeletePopupComponent>,
  ) {}

  ngOnInit() {}

}
