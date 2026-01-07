import { Component, OnInit, Inject } from "@angular/core";
import { SafeResourceUrl, DomSanitizer } from "@angular/platform-browser";
import { PortalFirmaService } from "app/services/softnet/portal-firma.service";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { ToastService } from "app/shared/services/toast-service";
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";
import {language} from "app/shared/language/language.properties"
import { TranslateService } from '@ngx-translate/core';
import { LocalStoreService } from 'app/shared/services/local-store.service';


@Component({
  selector: "app-configurar-parametro",
  templateUrl: "./configurar-parametro.component.html",
  styleUrls: ["./configurar-parametro.component.css"],
})
export class ConfigurarParametroComponent implements OnInit {
  estampado: any = { visible: false, invisible: false };
  selloTiempo: any = { ninguno: false, propio: false, softnet: false };
  config: any = { visible: false, invisible: false };
  urlSafe: SafeResourceUrl;
  posicionFirmas: any = [];
  estiloFirma: any = [];
  visibleImagen=false;
  url: any = "";
  languages = language
  empresa: any = "";
  personalizado: boolean = false;

  imagenFirma: any;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<ConfigurarParametroComponent>,
    private portalFirmaService: PortalFirmaService,
    public sanitizer: DomSanitizer,
    private toastService: ToastService,
    private loader: AppLoaderService,
    public translate: TranslateService,
    private localStorage: LocalStoreService
  ) {
    let idioma: string = localStorage.getItem('idioma');
    this.translate.use(idioma);
  }

  ngOnInit(): void {
    this.empresa = this.data.payload;
    this.portalFirmaService
      .listar(this.empresa.codigoEmpresa)
      .subscribe((res) => {
        this.visibleImagen=res.flagImagen
        this.estampado.visible = res.flagEstampado ? true : false;
        this.estampado.invisible = res.flagEstampado ? false : true;
        this.validarSelloTiempo(res.valorFlagSelloTiempo);
        this.urlSafe =
          "data:image/png;base64," +
          (this.sanitizer.bypassSecurityTrustResourceUrl(res.imagen) as any)
            .changingThisBreaksApplicationSecurity;
        this.config = res;
        this.config.nuevaImagen = null;
      });
  }

  validarSelloTiempo(valorFlagSelloTiempo) {
    switch (valorFlagSelloTiempo) {
      case 0:
        this.selloTiempo.ninguno = true;
        this.selloTiempo.propio = false;
        this.selloTiempo.softnet = false;
        break;
      case 1:
        this.selloTiempo.ninguno = false;
        this.selloTiempo.propio = true;
        this.selloTiempo.softnet = false;
        break;
      case 2:
        this.selloTiempo.ninguno = false;
        this.selloTiempo.propio = false;
        this.selloTiempo.softnet = true;
        break;
      default:
        return 0;
    }
  }

  setEstampado(event: any) {
    this.config.flagEstampado = event?.value;
  }
  cerrar() {
    this.dialogRef.close();
  }

  close() {
    this.dialogRef.close();
  }

  onSelectFile(event) {
    this.config.nomimagen= event.target.files[0].name
    if(event.target.files[0].type.search('image/') > -1) {
      var reader = new FileReader();
      reader.readAsDataURL(event.target.files[0]);
      reader.onload = (event) => {
        this.urlSafe = event.target.result;
        this.config.nuevaImagen = event.target.result;
      };
    } else {
      this.toastService.showWarning('Formato no soportado. Debe seleccionar una imagen .png o .jpg', 'Advertencia')
      this.imagenFirma = null;
    }
  }

  aceptar() {
    this.config.flagQR;
    this.config.codigoEmpresa = this.empresa.codigoEmpresa;
    this.config.valorFlagSelloTiempo = this.getSelloTiempo();
    this.loader.open();
    console.log(this.config);
    this.portalFirmaService.modificar(this.config).subscribe((p) => {
      if (p.estado != null) {
        if (p.estado) {
          this.loader.close();
          this.dialogRef.close(true);
          this.toastService.showSuccess(p.mensaje, "Éxito");
        } else this.toastService.showError(p.mensaje, "Error");
      } else this.toastService.showError("Error de conexión", "Error");
    });
  }


  onClickNinguno(){
    this.selloTiempo.ninguno = true;
    this.selloTiempo.propio = false;
    this.selloTiempo.softnet = false;
  }

  onClickPropio(){
    this.selloTiempo.ninguno = false;
    this.selloTiempo.propio = true;
    this.selloTiempo.softnet = false;
  }

  onClickSoftnet(){
    this.selloTiempo.ninguno = false;
    this.selloTiempo.propio = false;
    this.selloTiempo.softnet = true;
  }

  getSelloTiempo() : number {
    if(this.selloTiempo.ninguno) return 0;
    if(this.selloTiempo.propio) return 1;
    if(this.selloTiempo.softnet) return 2;
    return -1;
  }

  changeImagen(event){
   
    this.visibleImagen=event.checked
    this.config.flagImagen=event.checked
  }

  changeQR(event){
   

    this.config.flagQR=event.checked
  }

}
