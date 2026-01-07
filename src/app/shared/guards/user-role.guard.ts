import { Injectable } from "@angular/core";
import {
  CanActivate,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  Router,
} from "@angular/router";
import { JwtAuthService } from "../services/auth/jwt-auth.service";
import { MatSnackBar } from "@angular/material/snack-bar";

@Injectable()
export class UserRoleGuard implements CanActivate {
  constructor(
    private jwtAuth: JwtAuthService, 
  ) {}

  canActivate() : boolean {
    var token = this.jwtAuth.getJwtToken();
    return token != null;
  }
}
