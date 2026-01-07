import { Component, OnInit } from "@angular/core";
import { DomSanitizer, SafeResourceUrl } from "@angular/platform-browser";
import { TranslateService } from "@ngx-translate/core";
import { MenuService } from "app/services/softnet/menu.service";
import { LocalStoreService } from "app/shared/services/local-store.service";


@Component({
  selector: 'welcome-app',
  templateUrl: './welcome.component.html',
  styleUrls: ['./welcome.component.css'],
})
export class WelcomeComponent implements OnInit {
  urlSafe: SafeResourceUrl;
  imagenWelcome: any = {}
  availableLangs = [{
    name: 'EN',
    code: 'en',
    flag: 'flag-icon-us'
  }, {
    name: 'ES',
    code: 'es',
    flag: 'flag-icon-pe'
  }, {
    name: 'PT',
    code: 'pt',
    flag: 'flag-icon-pt'
  }]
  currentLang = null;
  nombreEmpresa = ""
  
  constructor(
    public sanitizer: DomSanitizer,
    private menuService: MenuService,
    public localStorage:LocalStoreService,
    private translate:TranslateService
  ) {
    let idioma = localStorage.getItem('idioma') || 'es'; 
    this.translate.use(idioma);
   }

  ngOnInit() {
    this.menuService.obtenerImagenBienvenida().subscribe(
      response => {
        if(response.estado) {
          let imagen = response.content;
          this.urlSafe = 'data:image/jpg;base64,' + (this.sanitizer.bypassSecurityTrustResourceUrl(imagen) as any).changingThisBreaksApplicationSecurity;      
        }
      }, err => {
        console.log('Error al obtener imagen de bienvenida: ' + err)
      }
    )
  }




}