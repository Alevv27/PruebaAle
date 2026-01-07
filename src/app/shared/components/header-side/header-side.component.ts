import { Component, OnInit, Input } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { JwtAuthService } from '../../services/auth/jwt-auth.service';
import { MatDialog } from '@angular/material/dialog';
import { MisCertificadosComponent } from 'app/views/configuracion/mis-certificados/mis-certificados.component';
import { LocalStoreService } from 'app/shared/services/local-store.service';
import { SafeResourceUrl, DomSanitizer } from '@angular/platform-browser';
import { CambiarClaveDialog } from 'app/views/sessions/cambiar-clave/cambiar-clave.component';
import { AyudaPopupComponent } from 'app/views/configuracion/ayuda-popup/ayuda-popup.component';
import { MenuService } from 'app/services/softnet/menu.service';
import { language } from "app/shared/language/language.properties"
import { environment } from 'environments/environment';
import { FAQDialogComponent } from 'app/views/sessions/faq/faq-dialog.component';
import { LayoutService } from 'app/shared/services/layout.service';
import { InactivityService } from "app/shared/services/monitoring/monitoring.service";

@Component({
  selector: 'app-header-side',
  styleUrls: ['./header-side.component.css'],
  templateUrl: './header-side.template.html'
})
export class HeaderSideComponent implements OnInit {
  environment = environment;
  @Input() notificPanel;

  languages = language

  public availableLangs = [{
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

  currentLang =null;
  logoEmpresa: string
  layoutConf: any;

  urlSafe: SafeResourceUrl;
  showCertificadoOptions: boolean = false;

  translateEnabled: boolean;

  loadingLogo: boolean;

  constructor(
    private dialog: MatDialog,
    private localStorage: LocalStoreService,
    private menuService: MenuService,
    private layout: LayoutService,
    private translate: TranslateService,
    private sanitizer: DomSanitizer,
    public jwtAuth: JwtAuthService,
    private InactivityService: InactivityService
  ) {}


  ngOnInit() {
    this.translateEnabled = environment.translate.enabled;
    this.layoutConf = this.layout.layoutConf;
    const lang = this.localStorage.getItem('idioma') || 'es';
    this.currentLang = this.availableLangs.filter(r => r.code == lang)[0];

    this.loadingLogo = true;
    this.menuService.obtenerLogoGrupo().subscribe(
      response => {
        this.loadingLogo = false;
        if (response.estado) {
          this.urlSafe = 'data:image/jpg;base64,' + (this.sanitizer.bypassSecurityTrustResourceUrl(response.content) as any).changingThisBreaksApplicationSecurity;
        }
      }, err => {
        this.loadingLogo = false;
        console.error('Error al obtener logo de grupo: ' + err);
      }
    )

    this.showCertificadoOptions = this.evaluarPermisosParaCertificados();
  }

  evaluarPermisosParaCertificados(): boolean {
    let perfiles = this.localStorage.getItem('perfiles');

    if (perfiles) {
      for (let perfil of perfiles) {
        if (perfil.nombrePerfil == 'ROLE_SIGNNER')
          return true;
      }

      return false;
    }
  }

  singOut(){
    this.InactivityService.contarInstancias(1);
    this.InactivityService.clearTimers();
    this.jwtAuth.signout();
  }

  changeTheme(theme) {
    // this.themeService.changeTheme(theme);
  }

  toggleNotific() {
    this.notificPanel.toggle();
  }

  setLang(lang) {
    this.currentLang = lang;
    this.translate.use(lang.code)
    this.localStorage.setItem('idioma', lang.code)
  }

  toggleSidenav() {
    if (this.layoutConf.sidebarStyle === 'closed') {
      return this.layout.publishLayoutChange({
        sidebarStyle: 'full'
      })
    }
    this.layout.publishLayoutChange({
      sidebarStyle: 'closed'
    })
  }
  
  openDialogCertificado() {
    this.dialog.open(MisCertificadosComponent, {
      width: '726px',
      disableClose: true,
      data: {
        certificados: null,
      }
    })
  }

  openDialogAyuda() {
    this.dialog.open(AyudaPopupComponent, {
      width: '600px'
    })
  }

  openDialogFAQ() {
    this.dialog.open(FAQDialogComponent, {
      disableClose: true,
    })
  }

  openCambiarClaveDialog() {
    this.dialog.open(CambiarClaveDialog, {
      width: '500px',
      maxWidth: '90%',
      maxHeight: '90%',
      data: {
        antiguaClaveRequerido: true,
      }
    });
  }

}