import { Component, Input } from "@angular/core";

@Component({
    selector: 'mini-comentario',
    templateUrl: './mini-comentario.component.html',
    styleUrls: ['./mini-comentario.component.css']
})
export class MiniComentarioComponent {
    @Input()
    comentario: any

    constructor() {}

}