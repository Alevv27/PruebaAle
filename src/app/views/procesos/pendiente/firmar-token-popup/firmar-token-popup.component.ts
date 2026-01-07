import { Component, OnInit, ElementRef, ViewChild, AfterViewInit, Inject } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { HttpClient, HttpParams, HttpUrlEncodingCodec } from '@angular/common/http';
import { isThisSecond } from 'date-fns';
import { NotificacionService } from 'app/services/softnet/notificacion.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormBuilder, FormGroup } from '@angular/forms';
import {parametro} from '../../../../shared/util/parametros'

@Component({
  selector: 'app-firmar-token-popup',
  templateUrl: './firmar-token-popup.component.html',
  styleUrls: ['./firmar-token-popup.component.css']
})
export class FirmarTokenPopupComponent implements OnInit, AfterViewInit {

  urlSafe: SafeResourceUrl;
  microservicios:any={usarPersonalizado:0}
  private reqBody: any;
  public itemForm: FormGroup;
  @ViewChild('form') postForm: ElementRef;
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<FirmarTokenPopupComponent>,
    private fb: FormBuilder,
    public sanitizer: DomSanitizer,public notificacionService:NotificacionService ,   private http: HttpClient) { 

    this.reqBody = new FormData();

   
  }


  ngOnInit(): void {
    //console.log(' firma token ')
    this.microservicios.urlFirmaServicio=parametro.urls.wsSiggnet
    this.microservicios=this.data.payload
    this.urlSafe= this.sanitizer.bypassSecurityTrustResourceUrl(parametro.urls.wsSiggnet);
    this.inicializar()
  }

  buildItemForm() {
    this.itemForm = this.fb.group({
      usarPersonalizado: [0]
    })
  }

  ngAfterViewInit() {
    //console.log('ngAfterViewInit trigger before',  this.postForm.nativeElement);
   // this.submitForm($event);
    this.postForm.nativeElement.submit();
    //console.log('ngAfterViewInit trigger after');
  }

  inicializar(){

    //getMicroservicio
  }

  onLoad() {
    //console.log('onLoad triggered.');
}

submitForm($event): boolean {
  //console.log('submitform')
  $event.stopPropagation();
  this.reqBody.append('usarPersonalizado', 0);
  this.http.post(parametro.urls.wsSiggnet, this.reqBody);
  //console.log(this.reqBody);
  return true;
}

/* 
  submitForm(){
    console.log('submitform')
    // values are custom encoded, not needed to show for example
    const myParams = new HttpParams({encoder: new HttpUrlEncodingCodec()})
    
    this.http.post(this.url, myParams, {responseType: 'text'}).subscribe(x => console.log(x));

    return true;
}
 */

}
