
import { Component, OnInit } from '@angular/core';
import * as echarts from "echarts";
import { AuditoriaService, FilterDate } from 'app/views/auditoria/auditoria.service';
import { TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { language } from 'app/shared/language/language.properties';
import { TourGuideService } from "app/shared/services/tour-guide.service";
import { LocalStoreService } from "app/shared/services/local-store.service";
import { consumoFirmas } from 'app/shared/language/traducciones.properties';

@Component({
  selector: 'app-consumo-firmas',
  templateUrl: './consumo-firmas.component.html',
  styleUrls: ['./consumo-firmas.component.scss']
})
export class ConsumoFirmasComponent implements OnInit {
  languages = language

  items: any[];
  filterDate: FilterDate;

  cargandoDatos: boolean;
  buscandoSubscription: Subscription;
  
  dataAxis;
  data;
  yMax: number;
  dataShadow;
  
  zoomBarOptions = {};
  traduccion=consumoFirmas;

  constructor(
    private auditoriaService: AuditoriaService,
    public translate: TranslateService,
    private TourGuideService:TourGuideService,
    public localStorage: LocalStoreService,
  ) {}

  ngOnInit() {
    this.filterDate = new FilterDate();

    this.filterDate.fechaInicio = new Date(new Date().getTime() - 7*24*60*60*1000);
    this.filterDate.fechaFin = new Date();

    this.buscar();
  }

  buscar() {
    if(this.buscandoSubscription) this.buscandoSubscription.unsubscribe()

    this.cargandoDatos = true;

    this.buscandoSubscription = this.auditoriaService.getReporteConsumo(this.filterDate).subscribe(
      (response) => {
        this.items = response;
        
        for(let item of this.items) {
          if(item.consumo == null) {
            item.consumo = [
              {
                year: this.filterDate.fechaInicio.getFullYear(), 
                month: this.filterDate.fechaInicio.getMonth() + 1, 
                cant: 0
              }
            ];
          }
        }

        this.cargarDatosEstadisticos();

        this.cargandoDatos = false;
      },
      (err) => {
        console.error("Error: ", err);
      }
    );
  }

  cargarDatosEstadisticos() {
    this.limpiarGrafico();

    if(this.items.length > 0) {
      for(let reporteConsumo of this.items) {
        for(let resultadoConsumo of reporteConsumo.consumo) {
          this.dataAxis.push(resultadoConsumo.month + '/' + resultadoConsumo.year);
          this.data.push(resultadoConsumo.cant);

          if(resultadoConsumo.cant > this.yMax) this.yMax = resultadoConsumo.cant;
        }
      }
    }

    this.zoomBarOptions = {
      tooltip: {
        show: true,
        backgroundColor: "#fff",
        extraCssText: "box-shadow: 0 0 3px rgba(0, 0, 0, 0.3); color: #444",
        axisPointer: {
          type: "line",
          animation: true
        }
      },

      color: [
        'rgba(15, 21, 77, 0.8)',
        'rgba(246,107,191, 0.8)',
        '#005eb8',
        '#FFC107',
        'rgba(15, 21, 77, 0.6)',
        '#9C27BB',
        'rgba(15, 21, 77, 0.4)',
        'rgba(146, 213, 249, 0.8)',
        '#9C27B0'
      ],
  
      xAxis: {
        data: this.dataAxis,
        axisLabel: {
          inside: false,
          textStyle: {
            color: "#000"
          }
        },
        axisTick: {
          show: false
        },
        axisLine: {
          show: false
        },
        z: 10
      },
  
      yAxis: {
        axisLine: {
          show: false
        },
        axisTick: {
          show: false
        },
        axisLabel: {
          textStyle: {
            color: "#999"
          }
        }
      },
  
      dataZoom: [
        {
          type: "inside"
        }
      ],
  
      series: [
        {
          // For shadow
          type: "bar",
          itemStyle: {
            normal: { color: "rgba(0,0,0,0.05)" }
          },
          barGap: "-100%",
          barCategoryGap: "40%",
          data: this.dataShadow,
          animation: false
        },
        {
          type: "bar",
          label: {
            show: true,
            position: 'top',
          },
          itemStyle: {
            normal: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: "#83bff6" },
                { offset: 0.5, color: "#188df0" },
                { offset: 1, color: "#03A9F4" }
              ])
            },
            emphasis: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: "#2378f7" },
                { offset: 0.7, color: "#2378f7" },
                { offset: 1, color: "#83bff6" }
              ])
            }
          },
  
          data: this.data
        }
      ]
    }  
  }

  limpiarGrafico() {
    this.dataAxis = [];
    this.data = [];
    this.yMax = 100;
    this.dataShadow = [];
  }

  startTour() {
    this.guia();
    this.TourGuideService.startTour();
  }

  guia() {
    const idioma = this.localStorage.getItem('idioma');
    this.TourGuideService.buttonTranslate(idioma);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].desde}`, `${this.traduccion[idioma].desDesde}`, '#desde', 'bottom', 1);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].hasta}`, `${this.traduccion[idioma].desHasta}`, '#hasta', 'bottom', 2);

    this.TourGuideService.añadirPasos(`${this.traduccion[idioma].buscar}`, `${this.traduccion[idioma].desBuscar}`, '#buscar', 'bottom', 3);
  }

}