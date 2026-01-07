import { Component, Inject, OnInit } from "@angular/core";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";

@Component({
    templateUrl: './info-validacion-dialog.component.html',
    styleUrls: ['./info-validacion-dialog.component.css'],
})
export class InfoValidacionDialog implements OnInit {
    info: any;
    color;

    constructor(
        @Inject(MAT_DIALOG_DATA) private data,
        public matDialog: MatDialogRef<InfoValidacionDialog>,
    ) {}

    ngOnInit() {
        this.info = this.data.info;
        this.color = this.info.estado == 0 ? 'orangered' : 'greenyellow'; 
    }
    
    formatFecha(fechaLong: string) : string {
        let time: number = Number.parseInt(fechaLong);
        return new Date(time).toLocaleString();
    }
}