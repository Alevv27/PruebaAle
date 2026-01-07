import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UsuarioProveedorBuscarComponent } from './usuario-proveedor-buscar.component';

describe('UsuarioProveedorBuscarComponent', () => {
  let component: UsuarioProveedorBuscarComponent;
  let fixture: ComponentFixture<UsuarioProveedorBuscarComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ UsuarioProveedorBuscarComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UsuarioProveedorBuscarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
