import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UsuarioProveedorDeletePopupComponent } from './usuario-proveedor-delete-popup.component';

describe('UsuarioProveedorDeletePopupComponent', () => {
  let component: UsuarioProveedorDeletePopupComponent;
  let fixture: ComponentFixture<UsuarioProveedorDeletePopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ UsuarioProveedorDeletePopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UsuarioProveedorDeletePopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
