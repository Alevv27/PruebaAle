import { Injectable } from "@angular/core";
import * as moment from "moment";

@Injectable({
    providedIn: 'root'
})
export class AdministracionUtilService {
    public static EXCEL_EXTENSION = ".xlsx"
    public static CSV_EXTENSION = ".csv"
    public static ZIP_EXTENSIONA = ".zip"

    downloadFile(blob: Blob, fileName: string, extension : string) {
        const link = document.createElement('a');
        link.href = window.URL.createObjectURL(blob);
        link.download = fileName + extension;
        link.click();
    }

    downloadDateFile(blob: Blob, extra: string, extension : string) {
        let fileName = moment().format("YYYYMMDD_HH_mm_ss") + extra;
        this.downloadFile(blob, fileName, extension);
    }

}