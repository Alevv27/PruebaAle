import { Injectable } from '@angular/core';
import { LoggerService } from './logger.service';

@Injectable({
  providedIn: 'root'
})
export class LoadPDFScriptService {

  constructor(
    private log: LoggerService,
  ) {}

  carga(archivos : string[], pdf) {
    this.log.debug(`Cargando documento: ${archivos}, ${pdf.length > 50 ? pdf.substring(0, 50) + '...': pdf}`)
    
    const render = new CustomEvent('successpdf', {
      detail: {
        pdf_det: atob(pdf)
      }
    });

    let archivosCargados: number = 0;
    for(let archivo of archivos) {
      let body = document.getElementsByTagName("div")[0];
      let script = document.createElement("script");
      script.type = 'text/javascript';
      script.async = false;

      if(archivo.includes("https:")) {
        this.log.debug(`libreria: ${archivo}`);
        script.src = archivo;
      } else {
        this.log.debug(`javascript: ${archivo}`);
        script.src = "./assets/" + archivo + ".js";
      }

      body.appendChild(script);
      script.onload = (ev) => {
        this.log.debug(`${archivo} cargado`)
        archivosCargados++;

        if (archivosCargados == archivos.length) {
          this.log.debug(`Carga de pdf script's finalizada`)
          window.dispatchEvent(render);
        }
      }
    }
  }
}
