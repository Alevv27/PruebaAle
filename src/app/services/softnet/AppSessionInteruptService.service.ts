import { Injectable } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { JwtAuthService } from "app/shared/services/auth/jwt-auth.service";
import { ConfirmPopupComponent } from "app/views/utils/confirm-popup/confirm-popup.component";
import { SessionInteruptService } from "session-expiration-alert";

@Injectable()
export class AppSessionInteruptService extends SessionInteruptService {
  constructor(
    private jwtAuth: JwtAuthService,
    private matDialog: MatDialog,
  ) { super(); }
  
  continueSession() {
    console.log(`I issue an API request to server.`);
  }

  stopSession() {
    this.matDialog.closeAll();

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
    
    console.log('Sesión expirada');
    this.jwtAuth.signout();
  }
}