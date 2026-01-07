import { Component, OnInit } from "@angular/core";
import { MatDialog, MatDialogRef } from "@angular/material/dialog";
import { MatTableDataSource } from "@angular/material/table";
import { CertificadoService } from "app/services/softnet/certificado.service";
import { ToastService } from "app/shared/services/toast-service";
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";
import { LocalStoreService } from "app/shared/services/local-store.service";
import { EnrolaPopup } from "./enrolar/enrola-popup.component";

import { TranslateService } from '@ngx-translate/core';
import {language} from "app/shared/language/language.properties"
export class Registro {
  codEmpresa: number;
  empresa: string;
  certificadoLabel: string;
  certificadoSerieSelected: any;
  serieCertificado: string;
  expiracion: string;
  editando: boolean;
}

@Component({
  selector: "app-mis-certificados",
  templateUrl: "./mis-certificados.component.html",
  styleUrls: ["./mis-certificados.component.css"],
})
export class MisCertificadosComponent implements OnInit {
  dataSource = new MatTableDataSource<Registro>();
  languages = language
  listCertificados: any[] = [];

  displayedColumns: string[] = ["empresa", "certificado", "serie certificado", "expiracion", "acciones"];

  initialTipoCertificado: any;
  tipoCertificadoSelected;
  tiposCertificados: any[] = [
    {
      codigo: 0,
      descripcion: "Cliente"
    },
    {
      codigo: 1,
      descripcion: "Servidor"
    },
  ]

  cambiosHechos: boolean;
  cargandoCertificados: boolean;
  visible = false;

  constructor(
    public dialogRef: MatDialogRef<MisCertificadosComponent>,
    private matDialog: MatDialog,
    private toastService: ToastService,
    private loader: AppLoaderService,
    private certificadoService: CertificadoService,
    private localStorage:LocalStoreService,
    public translate: TranslateService
  ) { 
    let idioma: string = localStorage.getItem('idioma');
    this.translate.use(idioma);
  }

  ngOnInit(): void {
    this.cambiosHechos = false;
    this.cargandoCertificados = true;

    this.inicializar();
  }

  close() {
    this.dialogRef.close(false);
  }

  inicializar() {
    this.cargarDatos()
  }

  cargarDatos() {
    this.cargandoCertificados = true;

    this.certificadoService
      .listar()
      .subscribe(
        response => {
          if(response.origenEstado > -1) this.tipoCertificadoSelected = this.tiposCertificados[response.origenEstado];
          else this.tipoCertificadoSelected = { codigo: -1 }

          let certificados: Registro[] = [];
          let registro: Registro;

          if(response.usuarioEmpresa) {
            for (let certificado of response.usuarioEmpresa) {
              registro = {
                codEmpresa: certificado.codigoEmpresa,
                empresa: this.nombreEmpresa(certificado.codigoEmpresa),
                certificadoLabel: certificado.certificadoUsuario,
                certificadoSerieSelected: certificado.certificadoSerie,
                serieCertificado: certificado.certificadoSerie,
                expiracion: certificado.fech_cert_expiracion,
                editando: false,
              };
  
              certificados.push(registro)
            }
          }
          
          this.dataSource.data = certificados;

          this.initialTipoCertificado = this.tipoCertificadoSelected;
          this.visible = true;

          this.listCertificados = response.listaCertificado;

          this.cargandoCertificados = false;

          /*
          this.dataSource.data = res.listaCertificado;
          this.tipoOrigen.clienteChecked = res.origenEstado == parametro.firma.certificadoToken
          this.tipoOrigen.servidorChecked = res.origenEstado == parametro.firma.certificadoHsm
          if (res.origenEstado == parametro.firma.certificadoHsm) 
            this.visible = true
          */

        },
        err => {
          this.cargandoCertificados = true;
          this.toastService.showError("Error de conexión", "Error");
          console.log("Error: ", err);
        }
      );
  }

  nombreEmpresa(codEmpresa: number): string {
    for (let sociedad of this.localStorage.getItem('sociedades'))
      if (sociedad.codigoEmpresa == codEmpresa) return sociedad.razonSocial;

    return null;
  }

  formatDate(fecha: string): string {
    try {
      let format: string = fecha.substr(0, 10) + " " + fecha.substr(11, 8);
      return format;
    } catch (error) {
      return "No establecido";  
      //console.error("Error: ", error);
    }
  }

  guardar() {
    this.loader.open();

    this.certificadoService
      .modificarOrigenCertificado(this.tipoCertificadoSelected.codigo)
      .subscribe(
        next => {
          this.loader.close();
          if (next.estado) {
            this.initialTipoCertificado = this.tipoCertificadoSelected;
            this.toastService.showSuccess(next.mensaje, "Hecho")
          } else {
            this.toastService.showError(next.mensaje, "Error")
          }
        },
        err => {
          this.loader.close()
          console.log("Error: ", err.message);
          this.toastService.showError("Error de conexión", "Error");
        }
      );
  }

  editar(element: Registro) {
    element.editando = true;
  }

  aceptarCambios(element: Registro) {
    element.editando = false;

    element.serieCertificado = element.certificadoSerieSelected; // Guardar la serie. Aún no enviada al backedn

    this.certificadoService.modificarCertificado(element.codEmpresa, element.certificadoSerieSelected)
      .subscribe(
        response => {
          if (response.estado) {
            this.toastService.showSuccess(response.mensaje, "Éxito");

            element.certificadoLabel = response.usuarioEmpresa.certificadoUsuario;
            element.expiracion = response.usuarioEmpresa.fech_cert_expiracion;
          } else {
            this.cancelarCambios(element);
            this.toastService.showError(response.mensaje, "Error");
            this.cancelarCambios(element);
          }
        },
        err => {
          this.cancelarCambios(element);
          this.toastService.showError("Error de conexión", "Error");
          console.error("Error: ", err);
        }
      )

  }

  cancelarCambios(element: Registro) {
    element.editando = false;
    for (let registro of this.dataSource.data)
      registro.certificadoSerieSelected = registro.serieCertificado; // Guardar la serie. Aún no enviada al backedn
  }

  abrirEnrolamiento() {
    this.matDialog.open(EnrolaPopup, {
      maxHeight: '300px'
    })
  }

  cambiarSeleccion() {
    this.cambiosHechos = this.initialTipoCertificado != null
      && this.initialTipoCertificado != this.tipoCertificadoSelected;
  }

}
