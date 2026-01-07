import { Component, OnInit, OnDestroy, AfterViewInit } from "@angular/core";
import { NavigationService } from "../../../shared/services/navigation.service";
import { ThemeService } from "../../services/theme.service";
import { Subscription } from "rxjs";
import { ILayoutConf, LayoutService } from "app/shared/services/layout.service";
import { JwtAuthService } from "app/shared/services/auth/jwt-auth.service";
import { MenuService } from "app/services/softnet/menu.service";
import { LocalStoreService } from "app/shared/services/local-store.service";

@Component({
  selector: "app-sidebar-side",
  styleUrls: ["./sidebar-side.component.css"],
  templateUrl: "./sidebar-side.component.html"
})
export class SidebarSideComponent implements OnInit, OnDestroy, AfterViewInit {
  public menuItems: any[];
  public hasIconTypeMenuItem: boolean;
  public iconTypeMenuTitle: string;
  private menuItemsSub: Subscription;
  loadingMenu: boolean
  public layoutConf: ILayoutConf;
  nombreEmpresa = "";


  constructor(
    private navService: NavigationService,
    public themeService: ThemeService,
    private layout: LayoutService,
    public jwtAuth: JwtAuthService,
    private menuService: MenuService,
    private localStorage: LocalStoreService,
  ) { }

  ngOnInit() {
    this.iconTypeMenuTitle = this.navService.iconTypeMenuTitle;

    this.loadingMenu = true;
    this.menuService.listar().subscribe(data => {
      this.loadingMenu = false;
      this.menuItems = data.listaModulo;
      this.hasIconTypeMenuItem = !!this.menuItems.filter(
        item => item.type === "icon"
      ).length;
      this.localStorage.setItem('menu', data.listaModulo);
    }, err => {
      this.loadingMenu = false;
    });

    this.nombreEmpresa = this.localStorage.getItem('nombreGrupo');


    this.layoutConf = this.layout.layoutConf;
  }

  ngAfterViewInit() { }

  ngOnDestroy() {
    if (this.menuItemsSub) {
      this.menuItemsSub.unsubscribe();
    }
  }

  toggleCollapse() {
    if (
      this.layoutConf.sidebarCompactToggle
    ) {
      this.layout.publishLayoutChange({
        sidebarCompactToggle: false
      });
    } else {
      this.layout.publishLayoutChange({
        // sidebarStyle: "compact",
        sidebarCompactToggle: true
      });
    }
  }
}
