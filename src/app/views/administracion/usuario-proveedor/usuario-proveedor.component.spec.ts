import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UsuarioProveedorComponent } from './usuario-proveedor.component';

describe('UsuarioProveedorComponent', () => {
  let component: UsuarioProveedorComponent;
  let fixture: ComponentFixture<UsuarioProveedorComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ UsuarioProveedorComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UsuarioProveedorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
