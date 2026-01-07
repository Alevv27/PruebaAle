import { Component, Inject, OnInit } from "@angular/core";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";

@Component({
    templateUrl: './info-popup.component.html',
    styleUrls: []
})
export class InfoPopupComponent implements OnInit {

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        public matDialogRef: MatDialogRef<InfoPopupComponent>,
    ) {}

    ngOnInit() {}

}