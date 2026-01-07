import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { JwtAuthService } from "app/shared/services/auth/jwt-auth.service";
import { MatDialogRef, MatDialog } from "@angular/material/dialog";
import { ConfirmPopupComponent } from "app/views/utils/confirm-popup/confirm-popup.component";
import { ParametroService } from 'app/services/softnet/parametro.service';
import { LocalStoreService } from "app/shared/services/local-store.service";
import { TourGuideService } from '../tour-guide.service';
import { Subscription, interval } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class InactivityService {
  
  private idleTime = 0;
  private continuar : boolean;
  tiempoRespuesta = 60000;
  tiempoInactividad = 900; //15 minutos
  contador = 0;
  private confirmaSesionExecuted = false;
  private sessionExcute = true;
  private intervalId;
  private timeoutId;
  private timerId;
  private intervalSubscription: Subscription;

  private timerStarted = false;
  private timerActive = true;
  codEmpresaPadre:any;

  constructor(private router: Router,
    private jwtAuthService: JwtAuthService,
    private matDialog: MatDialog,
    private localStorageService:LocalStoreService,
    private TourGuideService: TourGuideService,
    private ParametroService: ParametroService

    ) {
      this.intervalSubscription?.unsubscribe();
   }

  startSessionHandler() {
    this.confirmaSesionExecuted = false;
    this.sessionExcute = true;
    this.timerStarted = false;
    this.timerActive = true;
    this.codEmpresaPadre=this.localStorageService.getItem('codigoEmpresa');  
  }

  startMonitoring() {
    this.resetTimer();
    document.onmousemove = () => this.resetTimer();
    document.onkeypress = () => this.resetTimer();
    this.parametroTiempos();
  }

  resetTimer() {
    this.idleTime = 0;
  }

  contarInstancias(number:any){
    this.resetTimer();
    this.contador = number;
  }

  confirmaSesion() {
    this.matDialog.closeAll();
    this.resetTimer();
    const matDialogRef: MatDialogRef<any> = this.matDialog.open(
      ConfirmPopupComponent,
      {
        data: {
          title: "Sesión por expirar",
          mensaje:"    ¿Desea terminar con la sesión?     ",
        },
      }
    );

    //continuar = false indica que seguiremos con el bucle del cronometro
    //continuar = true indica terminamos el bucle del cronometro
    matDialogRef.afterClosed().subscribe((result) => {

      if(result ===true){
        this.resetTimer();
        this.continuar = true;
        this.contador = 1;
        this.confirmaSesionExecuted = false;
        this.sessionExcute = false;
        this.stopSession();

      }else if(result ===false){
        this.resetTimer();
        this.continuar = false;
        this.contador = 0;
        this.confirmaSesionExecuted = true;
        this.timerStarted = false;
        this.timerActive = true;
      } else{
        this.resetTimer();
        this.contador = 1;
        this.continuar = true;
        this.confirmaSesionExecuted = false;
        this.sessionExcute = false;
      }
    });

    //confirmaSesionExecuted es false se ejecuta la funcionalidad de cerrar
    //session forzadamente sino responde tras 60 segundos. 
    this.timeoutId = setTimeout(() => {
      if(!this.confirmaSesionExecuted){
        matDialogRef.close();
        this.stopSession();
      }
    },this.tiempoRespuesta);
  }

  clearTimers(){
    clearInterval(this.intervalId);
    clearTimeout(this.timeoutId);
    clearInterval(this.timerId);
    this.intervalSubscription?.unsubscribe();
  }

  stopSession() {
    this.matDialog.closeAll();
    this.resetTimer();
    this.matDialog.open(ConfirmPopupComponent, {
      disableClose: true,
      minWidth: '60px',
      data: {
        title: 'Sesión expirada',
        mensaje: 'Su sesión se ha expirado. Vuelva a iniciar sesión.',
        cancelDisabled: true,
        confirmLabel: 'Ok',
      }
    })
    this.sessionExcute = false;
    console.log('Sesión expirada');
    this.clearTimers();
    this.jwtAuthService.signout();
  }

  parametroTiempos(){
    this.ParametroService.listar().subscribe(resultado => {
      resultado.forEach(elemento => {
        if(elemento.codigoGrupo==28 && elemento.codigo ==1){
          this.tiempoInactividad = elemento.valor;
        } else if(elemento.codigoGrupo==28 && elemento.codigo ==2){
          this.tiempoRespuesta = (parseInt(elemento.valor)*1000);
        } 
      });
    });  
  }


  //va incrementando si es +10 y el contador de Instancias != mostramos la interface de confirmarsession
  // si devuele true se cierra el ciclo
  checkIdleTime() {
    this.idleTime = this.idleTime + 1;
    if (this.idleTime > this.tiempoInactividad && this.contador != 1) {
      this.TourGuideService.culminarTour();
      this.idleTime = 0;
      this.confirmaSesionExecuted = false;
      this.confirmaSesion();
    
      if(this.continuar){
        this.resetTimer();
        return true;
      }else{
        this.resetTimer();
        return false;
      }
    }
  }

  //llama a getTokenStatus() cada 3 minutos
  generaToken(){
    this.intervalSubscription?.unsubscribe();

    this.intervalSubscription = interval(200000).subscribe(() => {
      this.jwtAuthService.refreshToken().subscribe( res=>{
      });      
    });

      /*this.intervalId = setInterval(() => {
        this.jwtAuthService.refreshToken();
      }, 180000);*/
  }

  startTimer() {
    if (!this.timerStarted) {
      this.timerStarted = true;
      this.timerId = setInterval(() => {
        if (this.timerActive) {
          if (this.checkIdleTime()) {
          this.timerActive = false;
          }
          }
      }, 1000);
    }
  }
}