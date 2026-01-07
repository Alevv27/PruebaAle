import { Pipe, PipeTransform } from "@angular/core";
import * as moment from "moment";

@Pipe({
    name: 'todate',
})
export class ToDatePipe implements PipeTransform {

    transform(value: number) {
        if(value) {
            return moment(value).format("DD-MM-YYYY");
        }
    }

}

@Pipe({
    name: 'todatetime',
})
export class ToDateTimePipe implements PipeTransform {

    transform(value: number) {
        if(value) {
            return moment(value).format("DD-MM-YYYY HH:mm:ss");
        }
    }

}