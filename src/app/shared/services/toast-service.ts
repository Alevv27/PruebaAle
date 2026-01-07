import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
  
import { ToastrService } from 'ngx-toastr';
  
@Injectable({
  providedIn: 'root'
})
export class ToastService {
  
  constructor(private toastr: ToastrService, private translateService: TranslateService) { }
  
  showSuccess(message, title?){
      this.toastr.success(this.translate(message), this.translate(title || 'Éxito'))
  }
  
  showError(message, title?){
      this.toastr.error(this.translate(message), this.translate(title || 'Error'))
  }
  
  showInfo(message, title?){
      this.toastr.info(this.translate(message), this.translate(title || 'Información'))
  }
  
  showWarning(message, title?){
      this.toastr.warning(this.translate(message), this.translate(title || 'Advertencia'))
  }
  

  private translate(txt: string): string {
    return this.translateService.instant(txt);
  }
}