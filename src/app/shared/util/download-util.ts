import * as moment from "moment";

export class DownloadUtil {
    public static EXCEL_EXTENSION = ".xlsx"
    public static CSV_EXTENSION = ".csv"
    public static ZIP_EXTENSION = ".zip"

    static downloadAnyFileBase64(base64: string, fileName: string) {
        const byteArray = new Uint8Array(
            atob(base64)
              .split("")
              .map((char) => char.charCodeAt(0))
          );
        const blob = new Blob([byteArray], {});
        const link = document.createElement('a');
        link.href = window.URL.createObjectURL(blob);
        link.download = fileName;
        link.click();
    }

    static downloadAnyFile(blob: Blob, fileName: string) {
        const link = document.createElement('a');
        link.href = window.URL.createObjectURL(blob);
        link.download = fileName;
        link.click();
    }

    static downloadFile(blob: Blob, fileName: string, extension : string) {
        const link = document.createElement('a');
        link.href = window.URL.createObjectURL(blob);
        link.download = fileName + extension;
        link.click();
    }

    static downloadDateFile(blob: Blob, extra: string, extension : string) {
        let fileName = moment().format("YYYYMMDDHHmmss") + extra;
        this.downloadFile(blob, fileName, extension);
    }

    static getTime() : string {
        return moment().format("YYYYMMDDHHmmss");
    }

}