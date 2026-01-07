import { Component, Inject, OnInit } from "@angular/core";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";

@Component({
    templateUrl: './confirm-popup.component.html',
    styleUrls: ['./confirm-popup.component.css'],
})
export class ConfirmPopupComponent implements OnInit {

    cancelDisabled: boolean
    confirmLabel: string

    constructor(
        @Inject(MAT_DIALOG_DATA) public data : any,
        private matDialogRef: MatDialogRef<ConfirmPopupComponent>,
    ) {}

    ngOnInit() {
        this.cancelDisabled = this.data.cancelDisabled || false
        this.confirmLabel = this.data.confirmLabel || 'Confirmar'
    }

    close(response : boolean) {
        this.matDialogRef.close(response);
    }
}