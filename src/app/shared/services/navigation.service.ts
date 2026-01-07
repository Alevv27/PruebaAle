import { Injectable, OnInit } from "@angular/core";
import { BehaviorSubject } from "rxjs";

interface IMenuItem {
  type: string; // Possible values: link/dropDown/icon/separator/extLink
  name?: string; // Used as display text for item and title for separator type
  state?: string; // Router state
  icon?: string; // Material icon name
  tooltip?: string; // Tooltip text
  disabled?: boolean; // If true, item will not be appeared in sidenav.
  sub?: IChildItem[]; // Dropdown items
  badges?: IBadge[];
}
interface IChildItem {
  type?: string;
  name: string; // Display text
  state?: string; // Router state
  icon?: string;
  sub?: IChildItem[];
}

interface IBadge {
  color: string; // primary/accent/warn/hex color codes(#fff000)
  value: string; // Display text
}

@Injectable()
export class NavigationService implements OnInit {
  constructor() {}

  ngOnInit() {

  }

  iconMenu: IMenuItem[] = [
    {
      name: "Gestion Documentos",
      type: "dropDown",
      tooltip: "Gestion Documentos",
      icon: "dashboard",
      state: "gestion-documento",
      sub: [
        { name: "Nuevo Proceso", state: "proceso" }
      ]
    },
    {
      name: "Procesos",
      type: "dropDown",
      tooltip: "Procesos",
      icon: "dashboard",
      state: "procesos",
      sub: [
        { name: "Pendiente", state: "pendiente" },
        { name: "En Curso", state: "curso" },
        { name: "Firmados", state: "firmados" },
        { name: "Rechazados", state: "rechazados" }
      ]
    },
    {
      name: "Administracion",
      type: "dropDown",
      tooltip: "Administracion",
      icon: "dashboard",
      state: "administracion",
      sub: [
        { name: "Personal", state: "personal" },
        { name: "Mis Empresas", state: "empresa" },
        { name: "Mis usuarios", state: "usuario" },
        { name: "Empresas Proveedores", state: "empresa-proveedor" },
        { name: "Usuarios Proveedores", state: "usuario-proveedor" }
      ]
    },
    {
      name: "Auditoria",
      type: "dropDown",
      tooltip: "Auditoria",
      icon: "dashboard",
      state: "auditoria",
      sub: [
       
        { name: "Reportes", state: "reportes" },
        { name: "Consumo Firmas", state: "consumo-firmas" }
      
      ]
    },
    {
      name: "Sistema",
      type: "dropDown",
      tooltip: "Sistema",
      icon: "dashboard",
      state: "sistema",
      sub: [
       
        
        { name: "Parametros", state: "parametros" }
      
      ]
    },


  ];

  separatorMenu: IMenuItem[] = [
    ];

  plainMenu: IMenuItem[] = [

  ];

  // Icon menu TITLE at the very top of navigation.
  // This title will appear if any icon type item is present in menu.
  iconTypeMenuTitle: string = "Frequently Accessed";
  // sets iconMenu as default;
  menuItems = new BehaviorSubject<IMenuItem[]>(this.iconMenu);
  // navigation component has subscribed to this Observable
  menuItems$ = this.menuItems.asObservable();

  // Customizer component uses this method to change menu.
  // You can remove this method and customizer component.
  // Or you can customize this method to supply different menu for
  // different user type.
  publishNavigationChange(menuType: string) {
    switch (menuType) {
      case "separator-menu":
        this.menuItems.next(this.separatorMenu);
        break;
      case "icon-menu":
        this.menuItems.next(this.iconMenu);
        break;
      default:
        this.menuItems.next(this.plainMenu);
    }
  }
}
