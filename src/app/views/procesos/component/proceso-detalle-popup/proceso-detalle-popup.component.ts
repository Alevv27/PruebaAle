import { Component, OnInit, Inject, ViewChild } from "@angular/core";
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog } from "@angular/material/dialog";
import { MatTableDataSource } from "@angular/material/table";
import { SelectionModel } from "@angular/cdk/collections";
import { MatPaginator } from "@angular/material/paginator";
import { MatSort } from "@angular/material/sort";
import { NotificacionService } from "app/services/softnet/notificacion.service";
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";
import { ToastService } from "app/shared/services/toast-service";
import { FirmarHsmPopupComponent } from "../../pendiente/firmar-hsm-popup/firmar-hsm-popup.component";
import { VerDocumentoPopupComponent } from "../ver-documento-popup/ver-documento-popup.component";
import { DownloadUtil } from "app/shared/util/download-util";
import { ColumnMode } from "@swimlane/ngx-datatable";
import { VerDocumentoComponent } from "../../../portal-firmas/portal-firmas/ver-documento/ver-documento.component";
import { language } from "app/shared/language/language.properties"
import { FirmaLoggedService } from "app/services/softnet/firma-logged.service";
import { LocalStoreService } from "app/shared/services/local-store.service";
import { ComentariosComponent } from "../../pendiente/comentarios/comentarios.component";
import { FirmaConLoginComponent } from "../firma-con-login/firma-con-login.component";
import { FirmaLogedPopup } from "../firma-con-login/firma-loged-popup/firma-loged-popup.component";
import { FirmaMutlipleDocumentoComponent } from "../../pendiente/firma-multiple-documento/firma-multiple-documento.component";

@Component({
  selector: "app-proceso-detalle-popup",
  templateUrl: "./proceso-detalle-popup.component.html",
  styleUrls: ["./proceso-detalle-popup.component.css"],
})
export class ProcesoDetallePopupComponent implements OnInit {
  ColumnMode = ColumnMode
  languages = language

  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort: MatSort;

  datosGenerales: any = [];
  displayedColumns: string[] = [
    "codigo",
    "nombreProceso",
    "descripcion",
    "firmaAplicada",
    "fechaInicio",
    "fechaCierre",
  ];

  integrantesColumns: string[] = ["tipoUsuario", "secuencia", "usuario", "empresa", "envio", "recepcion", "lectura", "firma"]

  documentosdColumns: string[] = ["nombreDocumento", "tipoDocumento", "accion"];
  
  listaDatoGeneral = new MatTableDataSource<any>([]);
  listaDocumentos = new MatTableDataSource<any>([]);
  listaIntegrantes = new MatTableDataSource<any>([]);
  listaNotificacion = []
  selection = new SelectionModel<any>(true, []);
  param: any = {}
  btnFirmar = false;
  viewCorreo: boolean = false;
  codigoEmpresa = 0
  isApprover: boolean;
  
  documentosFirmables: number;
  flagFirmaDataEntry:boolean=false;
  listaFirmaUsuarios = []
  documentos = []
  flagReporte: boolean = false;
  flagComentarioLeido: boolean = false;
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any, 
    private toastService: ToastService, 
    private loader: AppLoaderService, 
    private dialog: MatDialog,
    public dialogRef: MatDialogRef<ProcesoDetallePopupComponent>,
    public notificacionService: NotificacionService,
    private firmaCLService:FirmaLoggedService,
    private localStorage: LocalStoreService,
  ) {}

  ngOnInit(): void {
    this.listaDatoGeneral.data = []
    this.viewCorreo = this.data.viewCorreo;
    this.isApprover = this.data.isApprover;
    this.flagReporte = this.data.flagReporte
    this.codigoEmpresa = this.data.codigoEmpresa
    if (this.viewCorreo){
      this.integrantesColumns.push("correo");
    }
    
    if(this.flagReporte){     
      this.cargarDatosNotificacionReporte(this.data.codigoNotificacion)
    } else {
        this.habilitaDataEntry(this.data.codigoNotificacion);
    }

    this.inicializar();
  }
  
  inicializar() {
    this.btnFirmar = this.data.firmarEnabled || false;
    this.listaNotificacion = []
    this.listaDatoGeneral.data.push(this.data.payload);
    this.verDetalle()
  }

  downloadFile(blob: Blob, fileName: string) {
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = fileName;
    link.click();
  }

  verDocumento(data: any = {}) {
    this.loader.open()
    data.codigoEmpresa = this.codigoEmpresa
    if (window.innerWidth < 850) {
      this.notificacionService.descargarFile(data)
        .subscribe((res) => {
          this.downloadFile(res.body, data.nombre_documento);
          this.listarTablas()
          this.loader.close()
        });
    } else {
      this.loader.close()
      let dialogRef: MatDialogRef<any> = this.dialog.open(
        VerDocumentoPopupComponent,
        {
          width: "850px",
          height: "98%",
          disableClose: true,
          data: {
            title: "title",
            payload: this.data.payload,
            codUsuario: this.data.codUsuario,
            fileName: data.nombre_documento,
            marcarLectura: this.data.marcarLectura,
          },
        }
      );

      dialogRef.keydownEvents().subscribe(key => {
        if (key.keyCode === 27) dialogRef.close();
      })

      dialogRef.afterClosed().subscribe(
        response => { this.listarTablas(); }
      )
    }
  }

  verDetalle() {
    if (this.data.bandeja) this.listarTablas()         

    if (this.data.nameBandeja == "PENDIENTE") this.btnFirmar = true
  }

  listarTablas() {
    this.notificacionService
      .verDetalle(this.data.codigoNotificacion, this.data.marcarRecepcion)
      .subscribe((res) => {
        this.listaDocumentos.data = res.documentos;

        this.documentosFirmables = 0;
        for(let documento of res.documentos) {
          if(documento.nom_tipo_documento != 'ANEXO') this.documentosFirmables += 1;
        }

        let integrantesOrdenados: any[] = res.integrantes || [];
        let informados: any[] = [];

        integrantesOrdenados = integrantesOrdenados.filter(integrante => {
          if (integrante.tipo_usuario && integrante.tipo_usuario == 2) { // Es informado
            informados.push(integrante);
            return false;
          }

          return true;
        });

        if (informados.length > 0) integrantesOrdenados.push(...informados);

        this.listaIntegrantes.data = integrantesOrdenados;
      });
  }

  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.listaDatoGeneral.data.length;
    return numSelected === numRows;
  }

  masterToggle() {
    this.isAllSelected()
      ? this.selection.clear()
      : this.listaDatoGeneral.data.forEach((row) => this.selection.select(row));
  }

  firmar() {
    if(this.flagFirmaDataEntry){
      this.firmarDocumentosDataEntry();
    }else if (!this.isApprover) {
      this.firmarDocumento();
    } else {
      this.aprobar();
    }

  }

  aprobar(data: any = {}, isNew?) {
    this.param = this.data.param;

    let title = !this.isApprover ? "Firma Digital" : "Aprobar Documentos";
    let dialogRef: MatDialogRef<any> = this.dialog.open(
      FirmarHsmPopupComponent,
      {
        width: "469px",
        disableClose: true,
        data: {
          title: title,
          payload: data,
          isApprover: this.isApprover,
          param: this.param,
        },
      }
    );

    dialogRef.keydownEvents().subscribe((key) => {
      if (key.keyCode === 27) dialogRef.close();
    });

    dialogRef.afterClosed().subscribe((res) => {
      if (res && this.isApprover) {
        this.dialogRef.close(res||this.flagComentarioLeido);
      }
    });
  }

  firmarDocumento() {
    this.listaNotificacion.push(this.data.payload)
    this.param.codigoEmpresa = this.codigoEmpresa;
    this.param.listaNotificacion = this.listaNotificacion;

    let title = "Firma Digital";
    let dialogRef: MatDialogRef<any> = this.dialog.open(
      FirmarHsmPopupComponent,
      {
        width: "469px",
        disableClose: true,
        data: {
          title: title,
          payload: this.data.payload,
          isApprover: this.data.isApprover,
          ruc: this.data.selectedEmpresa,
          empresa: this.data.selectedEmpresa,
          codigoEmpresa: this.codigoEmpresa,
          notificaciones: this.listaNotificacion,
        },
      }
    );

    dialogRef.keydownEvents().subscribe(key => {
      if (key.keyCode === 27) dialogRef.close();
    })

    dialogRef.afterClosed().subscribe(
      res => {
        if (res) this.dialogRef.close(true||this.flagComentarioLeido);
      });
  }

  descargarCargp() {
    this.loader.open();
    this.notificacionService.descargaCargoElectronico(this.data.codigoNotificacion)
      .subscribe(p => {
        DownloadUtil.downloadFile(
          p.body,
          this.data.codigoNotificacion + DownloadUtil.getTime() + "_AcusesElectronicos",
          DownloadUtil.ZIP_EXTENSION
        );

        this.loader.close();
      });
  }

  close() {
    this.listaDatoGeneral.data = []
    this.dialogRef.close({actualizar:this.flagComentarioLeido});
  }

  abrirVisor(row) {
    this.loader.open('Cargando documento...')
    // Obteniendo archivo de documento
    this.notificacionService.obtenerArchivoBase64(row, this.data.marcarLectura).subscribe(
      response => {
        if(response.estado) {
          let documento = { contenido: response.contenido }

          let dialogRef: MatDialogRef<any> = this.dialog.open(
            VerDocumentoComponent,
            {
              width: "850px",
              height: "98%",
              disableClose: true,
              panelClass: "dialog-ver-documento",
              data: {
                notificacion: true,
                isApprover: this.isApprover,
                codigoNotificacion: row.cod_notificacion,
                codigoDocumento: row.cod_documento,
                payload: documento,
                codigoUsuario: 0,
                codigoEmpresa: this.data.selectedEmpresa.codigoEmpresa,
                selectedEmpresa: this.data.selectedEmpresa,
                ruc: null,
                marcarLectura: this.data.marcarLectura,
              },
            }
          );
      
          dialogRef.keydownEvents().subscribe((key) => {
            if (key.keyCode === 27) dialogRef.close();
          });

          dialogRef.afterClosed().subscribe(
            close => {
              this.listarTablas();
              if(close) this.dialogRef.close(close||this.flagComentarioLeido);
            }
          )
        } else 
          this.toastService.showError('No se pudo obtener archivo', 'Error');
        
        this.loader.close();
      }, err => {
        this.toastService.showError('Error de conexión', 'Error')
        console.error('Error: ', err)
        this.loader.close();
      }
    )
  }

  descargar(documento) {
    this.notificacionService.downloadDocument(documento.cod_documento, this.data.marcarLectura).subscribe(
      response => {
        if(response.estado) {
          DownloadUtil.downloadAnyFileBase64(response.contenido, response.nombre);
          this.listarTablas();
        } else {
          this.toastService.showError(response.mensaje);
        }
      }, 
      err => {
        this.toastService.showError('Error de conexión');
      }
    )
  }

  abrirComentarios() {
    let dialogRef: MatDialogRef<any> = this.dialog.open(
      ComentariosComponent,
      {
        width: "650px",
        height: "50%",
        data: {
          title: "Comentarios",
          codNotificacion : this.listaDatoGeneral.data[0].codigoNotificacion,
          marcarLectura: this.data.marcarLectura
        },
      }
    );
    
    dialogRef.afterClosed().subscribe(
      res => {
        if(res.actualizar)
        this.flagComentarioLeido=true;
      });
  }

 
  
  habilitaDataEntry(codNotif) {
    this.firmaCLService.obtenerEstado(codNotif).subscribe(
      (res) => {
       if(res.firmaConfig){
         this.flagFirmaDataEntry=true //deshabilitamos antiguo
         this.listaFirmaUsuarios=res.listaFirmaUsuarios
         this.documentos=res.documentos
         this.insertarFirmasDocumento(this.documentos,this.listaFirmaUsuarios);
       }
      }, 
      (err) => {
        console.log(err);
      }
    )
  }

  //Integracion visor vippinn
  verDocumentoFCL(){
    let dialogRef: MatDialogRef<any> = this.dialog.open(
      FirmaConLoginComponent,
      {
        width: "98%",
        height: "98%",
        autoFocus: false, 
        disableClose: true,
        panelClass: "dialog-ver-documento",
        data: {
          title: "title",
          cn:this.listaDatoGeneral.data[0].codigoNotificacion,
          listaFirmaUsuarios:this.listaFirmaUsuarios,
          documentos:this.documentos,
          marcarLectura: this.data.marcarLectura,
          isApprover:this.isApprover,
          firmado: this.btnFirmar,
          flagReporte: this.flagReporte
        },
      }
    );


    dialogRef.afterClosed().subscribe(
      close => {
        this.listarTablas();
        if(close) this.dialogRef.close(close||this.flagComentarioLeido);
      }
    )
  }

  cargarDatosNotificacionReporte(codNotif) {
    this.firmaCLService.getFirmaUsuarioByCodigoNotificacion(codNotif).subscribe(
      response => {
        if(response.estado) {          
          this.flagFirmaDataEntry=true
          this.listaFirmaUsuarios=response.listaFirmaUsuarios
          this.documentos=response.listaDocumentos
          this.isApprover = false
          this.btnFirmar = false
          this.insertarFirmasDocumento(this.documentos,this.listaFirmaUsuarios);
        } 
      }, 
      err => {
        console.log(err);
      }
    )
  }

  firmarDocumentosDataEntry(){
    let matDialogRef = this.dialog.open(FirmaLogedPopup, {
        disableClose: true,
        data: {
            cn: this.data.codigoNotificacion,
            isApprover:this.isApprover || false
        }
    })
    matDialogRef.afterClosed().subscribe(
      close => {
        this.listarTablas();
        if(close) this.dialogRef.close(close||this.flagComentarioLeido);
      }
    )
  }

  insertarFirmasDocumento(documents: any[], listaFirmaUsuarios: any[]){
    documents.forEach(document => {
      if(document?.firmas == undefined || document?.firmas == null ||  document?.firmas.length == 0){
        document.firmas = []
      }
      document.collapsed = true;
      listaFirmaUsuarios.forEach(firmaUsuarioDocumento => {
        if (document.cod_documento == firmaUsuarioDocumento.codigo_documento) {
          document.firmas.push(firmaUsuarioDocumento);
        }
      });
    });
  }

  abrirFirmaMultiplePosiciones() {
    let matDialogRef = this.dialog.open(FirmaMutlipleDocumentoComponent, {
      width: '96%',
      height: '98%',
      disableClose: true,
      data: {
        notificacion: this.data,
        empresa: {codigoEmpresa: this.codigoEmpresa},
        documentos: this.listaDocumentos.data,
        aprobador: this.isApprover,
      }
    })

    matDialogRef.afterClosed().subscribe(firmado => {
      if(firmado) {
        this.listarTablas();
        this.dialogRef.close(true)
      }
    })
  }

}
