import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { MatDialog, MatDialogRef } from "@angular/material/dialog";
import { MatTableDataSource } from "@angular/material/table";
import { TranslateService } from "@ngx-translate/core";
import { ColumnMode } from "@swimlane/ngx-datatable";
import { AppLoaderService } from "app/shared/services/app-loader/app-loader.service";
import { LocalStoreService } from "app/shared/services/local-store.service";
import { ToastService } from "app/shared/services/toast-service";
import { ProcesoPopupComponent } from "../../proceso/proceso-popup/proceso-popup.component";
import { DataentryService } from 'app/services/softnet/dataentry.service';
import { ConfigDefectoService } from "app/services/softnet/config-defecto.service";
import { ConfigDefectoUsuarioService } from "app/services/softnet/config-defecto-usuario.service";
import { forkJoin, of } from 'rxjs';
import { catchError, map, switchMap, finalize } from 'rxjs/operators';



@Component({
  selector: "app-configuracion-defecto",
  templateUrl: "./configuracion-defecto.component.html",
  styleUrls: ["./configuracion-defecto.component.css"],
})
export class ConfiguracionDefectoComponent implements OnInit {

  ColumnMode = ColumnMode;
  horizontalScrollbar = true;

  form: FormGroup;

  displayedColumns = ["nombre", "activo", "acciones"];
  dataSource = new MatTableDataSource<any>([]);
  cargandoLista = false;
  modo: "list" | "crear" | "editar" | "duplicar" = "list";
  tituloForm = "Nueva configuración de firmas por defecto";
  listaIntegrante: any[] = [];
  listaIntegranteAuth: any[] = [];
  listaUbicaciones: any[] = [];
  selectedConfigId: number | null = null;
  private empresasById: Record<number, string> = {};

  constructor(
    private fb: FormBuilder,
    private dialog: MatDialog,
    private toast: ToastService,
    private loader: AppLoaderService,
    private localStorage: LocalStoreService,
    public translate: TranslateService,
    private maeSrv: ConfigDefectoService,
    private detSrv: ConfigDefectoUsuarioService,
    private toastService: ToastService,
    private dataSrv: DataentryService
  ) {
    this.form = this.fb.group({
      codConfiguracion: [null],
      nombreConfiguracion: ["", [Validators.required, Validators.maxLength(120)]],
      descripcion: [""],
      activo: [true, Validators.required],
    });
  }

  ngOnInit(): void {
    this.horizontalScrollbar = window.innerWidth < 599;
    this.cargarLista();
  }

  cargarLista() {
    this.modo = "list";
    this.cargandoLista = true;
    this.maeSrv.listar(0, 100).subscribe({
      next: (rows: any[]) => {
        this.dataSource.data = rows ?? [];
        this.cargandoLista = false;
      },
      error: () => {
        this.toast.showError("No se pudo listar", "Error");
        this.cargandoLista = false;
      },
    });
  }


  nuevo() {
    this.modo = "crear";
    this.tituloForm = "Nueva configuración de firmas por defecto";
    this.form.reset({ codConfiguracion: null, nombreConfiguracion: "", activo: true, descripcion: "" });
    this.listaIntegrante = [];
  }

  editar(row: any) {
    this.modo = "editar";
    this.tituloForm = "Editar configuración de firmas por defecto";
    this.onSeleccionCfgDefecto(row.codConfiguracion);

  }
  duplicar(row: any) {
    this.modo = "duplicar";
    this.tituloForm = "Duplicar configuración de firmas por defecto";
    this.onSeleccionCfgDefecto(row.codConfiguracion, true);
  }

  eliminar(row: any) {
    this.maeSrv.eliminarHard(row.codConfiguracion).subscribe({
      next: () => {
        this.toast.showSuccess("Eliminado", "Éxito"); this.cargarLista();
        this.listaIntegrante = [...this.listaIntegrante];
      },
      error: () => this.toast.showError("No se pudo eliminar", "Error"),
    });
  }


  desactivarEstado(row: any) {
    this.maeSrv.desactivar(row.codConfiguracion).subscribe({
      next: () => {
        row.estado = 0;
        row.activo = false;
        this.toast.showSuccess("Desactivado", "Éxito");
        this.listaIntegrante = [...this.listaIntegrante];
      },
      error: () => this.toast.showError("No se pudo desactivar", "Error"),
    });
  }

  toggleActivo(row: any) {
    const activar = !(row.estado === 1 || row.activo === true);
    const req = activar
      ? this.maeSrv.activar(row.codConfiguracion)
      : this.maeSrv.desactivar(row.codConfiguracion);

    req.subscribe({
      next: () => {
        row.estado = activar ? 1 : 0;
        row.activo = activar;
        this.toast.showSuccess("Actualizado", "Éxito");
        this.listaIntegrante = [...this.listaIntegrante];
      },
      error: () => this.toast.showError("No se pudo actualizar", "Error"),
    });
  }

  private cargarEmpresasCatalogo() {
    return forkJoin([this.dataSrv.listar(false), this.dataSrv.listar(true)]).pipe(
      map(([internas, prov]) => {
        this.empresasById = [...(internas ?? []), ...(prov ?? [])].reduce((acc, e) => {
          const id = e?.codigoEmpresa ?? e?.codEmpresa;
          const nombre = e?.razonSocial ?? e?.razon_social ?? e?.nombreEmpresa;
          if (id && nombre) acc[id] = nombre;
          return acc;
        }, {} as Record<number, string>);
        return true;
      }),
      catchError(() => {
        this.empresasById = {};
        return of(true);
      })
    );
  }

  private findUsuarioEnPaginas(
    match: (x: any) => boolean,
    paramBase: { texto: string; codigoEmpresa: number },
    page = 0
  ) {
    return this.dataSrv.listarUsuarioEmpresaPaginado({ ...paramBase, page }).pipe(
      switchMap((res: any) => {
        const content = Array.isArray(res?.content) ? res.content : [];
        const user = content.find(match) ?? null;
        const number = res?.number ?? page;
        const last = !!res?.last || (res?.totalPages ?? 0) <= number + 1;
        return (user || last) ? of(user ?? null)
          : this.findUsuarioEnPaginas(match, paramBase, number + 1);
      }),
      catchError(() => of(null))
    );
  }

  onSeleccionCfgDefecto(codCfg: number, isDuplicar: boolean = false) {
    if (!codCfg) return;

    this.selectedConfigId = codCfg;
    this.loader.open();

    this.cargarEmpresasCatalogo().pipe(
      switchMap(() => this.maeSrv.obtener(codCfg)),
      switchMap((mae: any) => {
        if (isDuplicar) {
          mae.nombreConfiguracion = `${mae.nombreConfiguracion} - copia`;
          mae.codConfiguracion = null;
        }
        this.form.patchValue({
          codConfiguracion: mae.codConfiguracion,
          nombreConfiguracion: mae.nombreConfiguracion,
          descripcion: mae.descripcion ?? "",
          activo: mae.estado === 1,
        });
        return this.detSrv.listarPorConfiguracion(codCfg);
      }),
      map((det: any[] = []) => det.filter(d => d.estado != 0).map(d => ({

        codigoUsuario: d.codUsuario,
        codigoEmpresa: d.codEmpresa,
        nombreEmpresa: this.empresasById[d.codEmpresa],
        tipoUsuario: d.tipUsuario,
        posicionFirma: d.posicionFirma ?? 'NN',
        paginaFirma: d.paginaFirma ?? 'PRIMERA',
        paginasPersonalizadas: d.numeroPagina || '',
        paginasPersonalizadasString: d.numeroPagina || '',
        nroSecuencia: d.secuencia ?? 1,
        firmaSinLogin: d.sinLogin ? 1 : 0,
        estado: d.estado,
        nombreCompleto: d.nombreCompleto ?? `${(d.nombres ?? '').trim()} ${(d.apellidos ?? '').trim()}`.trim(),
      }))),
      finalize(() => this.loader.close()),
      switchMap((lista: any[]) => {
        const jobs = lista.map((row, idx) => {
          const paramBase = { texto: row.documentoIdentidad ?? '', codigoEmpresa: row.codigoEmpresa || 0 };
          const matcher = (x: any) => x?.codigoUsuario === row.codigoUsuario ||
            (!!row.documentoIdentidad && x?.documentoIdentidad === row.documentoIdentidad);

          return this.findUsuarioEnPaginas(matcher, paramBase).pipe(
            map(u => ({ idx, u }) as { idx: number; u: any | null }),
            catchError(() => of({ idx, u: null } as { idx: number; u: any | null }))
          );
        });

        return jobs.length
          ? forkJoin(jobs).pipe(
            map((updates: Array<{ idx: number; u: any | null }>) => {
              const copia = [...lista];


              updates.forEach(({ idx, u }) => {

                if (!u) return;
                const d = copia[idx];

                d.documentoIdentidad = u.documentoIdentidad;
                d.nombres = u.nombres;
                d.apellidos = u.apellidos;
                d.correo = u.correo;
                d.listaPerfil = u.listaPerfil ?? [];


              });
              return copia;
            })
          )
          : of(lista);
      }),
      finalize(() => this.loader.close())
    )
      .subscribe({
        next: (lista) => {
          this.listaIntegrante = [...lista];
          this.dataSource.data = this.listaIntegrante;
          this.toastService.showSuccess('Configuración aplicada a todos los integrantes', 'Éxito');
        },
        error: () => {
          this.toastService.showError('No se pudo aplicar la configuración', 'Error');
        },
      });
  }


  cancelarForm() { this.cargarLista(); }

  openAgregarIntegrante(idProvider: boolean) {
    const dialogRef: MatDialogRef<any> = this.dialog.open(ProcesoPopupComponent, {
      width: "650px",
      disableClose: true,
      data: {
        title: "Nuevo Integrante",
        listTipoEmpresa: null,
        idProvider
      },
    });

    dialogRef.afterClosed().subscribe((res) => {
      if (!res?.listaUsuarios?.length) return;

      let insertados = 0;

      res.listaUsuarios.forEach((u: any) => {
        const repetido = this.listaIntegrante.some(i => i.codigoUsuario === u.codigoUsuario);
        if (repetido) return;

        const codEmpSel =
          u.codEmpresa ??
          u.codigoEmpresa ??
          u.idEmpresa ??
          res?.empresa?.codigo ??
          res?.empresa?.codEmpresa ??
          res?.codigoEmpresa ??
          null;

        u.codEmpresa = codEmpSel;
        u.nroSecuencia = 1;

        if (Array.isArray(u.listaPerfil) && u.listaPerfil.length === 1) {
          u.tipoUsuario = u.listaPerfil[0].codigo;
        }

        u.paginaFirma = 'PRIMERA';
        u.paginasPersonalizadas = [];
        u.paginasPersonalizadasString = '';
        u.firmaSinLogin = 0;

        this.listaIntegrante.push(u);
        insertados++;
      });


      if (insertados) this.toast.showSuccess(`Se agregaron ${insertados} usuario(s)`, "Éxito");
      else this.toast.showInfo("Los usuarios seleccionados ya estaban agregados", "Aviso");
      this.listaIntegrante = [...this.listaIntegrante];
    });
  }

  seleccionPerfil(codigo: number, usuario: any) {
    if (codigo != 3) {
      if (this.listaIntegranteAuth.indexOf(usuario) === -1) this.listaIntegranteAuth.push(usuario);
    } else if (codigo == 3 && this.listaIntegranteAuth.indexOf(usuario) > -1) {
      this.listaIntegranteAuth.splice(this.listaIntegranteAuth.indexOf((u) => u === usuario), 1);
    }
  }

  actualizarPaginasPersonalizadas(row: any) {
    const raw = (row.paginasPersonalizadasString || '').trim();
    const regex = /^(\d+(-\d+)?)(,\d+(-\d+)?)*$/;
    row.paginasPersonalizadas = regex.test(raw) ? raw : null;
  }

  onToggleSinLogin(row: any, event: any) {
    row.firmaSinLogin = event.checked ? 1 : 0;
  }

  quitarIntegrante(integrante: any) {
    const idx = this.listaIntegrante.findIndex(i => i.codigoUsuario === integrante.codigoUsuario);
    if (idx >= 0) {
      this.listaIntegrante.splice(idx, 1);
      this.listaIntegrante = [...this.listaIntegrante];

      const dto = {
        codConfiguracion: this.selectedConfigId,
        codEmpresa: integrante.codigoEmpresa,
        codUsuario: integrante.codigoUsuario,
        tipUsuario: integrante.tipoUsuario
      };

      this.detSrv.desactivarEstado(dto).subscribe({
        next: () => this.toast.showSuccess('Integrante eliminado', 'Éxito'),
        error: () => this.toast.showError('Error al eliminar', 'Error')
      });
    }
  }

  private paginasValidas(cadena: string): boolean {
    const rx = /^(\d+(-\d+)?)(,\d+(-\d+)?)*$/;
    return rx.test((cadena || '').trim());
  }
  guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.showWarning("Complete los campos obligatorios", "Aviso");
      return;
    }

    if (this.listaIntegrante.length === 0) {
      this.toast.showWarning("Agregue al menos un integrante", "Aviso");
      return;
    }

    const paginasMal = this.listaIntegrante.some(i =>
      i.paginaFirma === 'PERSONALIZADA' &&
      !this.paginasValidas(i.paginasPersonalizadasString || '')
    );
    if (paginasMal) {
      this.toast.showWarning("Revise las páginas personalizadas (ej: 1,3-5)", "Aviso");
      return;
    }

    const maeBody = {
      codConfiguracion: this.form.value.codConfiguracion,
      nombreConfiguracion: this.form.value.nombreConfiguracion,
      estado: this.form.value.activo ? 1 : 0
    };

    this.loader.open();

    const opMae$ = maeBody.codConfiguracion
      ? this.maeSrv.actualizar(maeBody.codConfiguracion, maeBody)
      : this.maeSrv.crear(maeBody);

    opMae$.subscribe({
      next: (m: any) => {
        const codCfg = m?.codConfiguracion ?? maeBody.codConfiguracion ?? m?.id ?? m?.codigo;

        const calls = this.listaIntegrante.map(i => {
          const body: any = {
            codConfiguracion: codCfg,
            codUsuario: i.codigoUsuario,
            tipUsuario: Number(i.tipoUsuario),
            posicionFirma: i.posicionFirma ?? 'NN',
            paginaFirma: i.paginaFirma ?? 'PRIMERA',
            numeroPagina: i.paginaFirma === 'PERSONALIZADA'
              ? (i.paginasPersonalizadas || i.paginasPersonalizadasString || '')
              : null,
            secuencia: i.nroSecuencia ?? 1,
            estado: 1,
            codEmpresa: i.codigoEmpresa || 0
          };

          return this.detSrv.crear(body);
        });

        let pending = calls.length;
        if (pending === 0) {
          this.loader.close();
          this.toast.showSuccess("Guardado", "Éxito");
          this.cargarLista();
          return;
        }

        calls.forEach(obs => obs.subscribe({
          next: () => {
            if (--pending === 0) {
              this.loader.close();
              this.toast.showSuccess("Configuración guardada", "Éxito");
              this.cargarLista();
            }
          },
          error: (e) => {
            console.error(e);
            this.loader.close();
            this.toast.showError("No se pudo guardar los detalles", "Error");
          }
        }));
      },
      error: (e) => {
        console.error(e);
        this.loader.close();
        this.toast.showError("No se pudo guardar la configuración", "Error");
      }
    });
  }

  actualizar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.showWarning("Complete los campos obligatorios", "Aviso");
      return;
    }

    if (this.listaIntegrante.length === 0) {
      this.toast.showWarning("Agregue al menos un integrante", "Aviso");
      return;
    }

    // Verifica si las páginas personalizadas son válidas
    const paginasMal = this.listaIntegrante.some(i =>
      i.paginaFirma === 'PERSONALIZADA' &&
      !this.paginasValidas(i.paginasPersonalizadasString || '')
    );
    if (paginasMal) {
      this.toast.showWarning("Revise las páginas personalizadas (ej: 1,3-5)", "Aviso");
      return;
    }

    const maeBody = {
      codConfiguracion: this.form.value.codConfiguracion,
      nombreConfiguracion: this.form.value.nombreConfiguracion,
      estado: this.form.value.activo ? 1 : 0
    };

    this.loader.open();

    const opMae$ = maeBody.codConfiguracion
      ? this.maeSrv.actualizar(maeBody.codConfiguracion, maeBody)
      : this.maeSrv.crear(maeBody);

    opMae$.subscribe({
      next: (m: any) => {
        const codCfg = m?.codConfiguracion ?? maeBody.codConfiguracion ?? m?.id ?? m?.codigo;

        const calls = this.listaIntegrante.map(i => {
          const body: any = {
            codConfiguracion: codCfg,
            codUsuario: i.codigoUsuario,
            tipUsuario: Number(i.tipoUsuario),

            posicionFirma: i.posicionFirma ?? 'NN',
            paginaFirma: i.paginaFirma ?? 'PRIMERA',
            numeroPagina: i.paginaFirma === 'PERSONALIZADA'
              ? (i.paginasPersonalizadas || i.paginasPersonalizadasString || '')
              : null,
            secuencia: i.nroSecuencia ?? 1,
            estado: 1,
            codEmpresa: i.codigoEmpresa || 0
          };

          return this.detSrv.crear(body);
        });

        let pending = calls.length;
        if (pending === 0) {
          this.loader.close();
          this.toast.showSuccess("Guardado", "Éxito");
          this.cargarLista();
          return;
        }

        calls.forEach(obs => obs.subscribe({
          next: () => {
            if (--pending === 0) {
              this.loader.close();
              this.toast.showSuccess("Configuración guardada", "Éxito");
              this.cargarLista();
            }
          },
          error: (e) => {
            console.error(e);
            this.loader.close();
            this.toast.showError("No se pudo guardar los detalles", "Error");
          }
        }));
      },
      error: (e) => {
        console.error(e);
        this.loader.close();
        this.toast.showError("No se pudo guardar la actualizar", "Error");
      }
    });
  }
}
