import { Routes } from "@angular/router";

import { ForgotPasswordComponent } from "./forgot-password/forgot-password.component";
import { SigninComponent } from "./signin/signin.component";
import { NotFoundComponent } from "./not-found/not-found.component";

export const SessionsRoutes: Routes = [
  {
    path: "signin",
    component: SigninComponent
  },
  {
    path: "signin/:data",
    component: SigninComponent
  },
  {
    path: "",
    children: [
      {
        path: "forgot-password",
        component: ForgotPasswordComponent,
        data: { title: "Forgot password" }
      },
    ]
  },
  {
    path: "not-found",
    component: NotFoundComponent,
  }
];
