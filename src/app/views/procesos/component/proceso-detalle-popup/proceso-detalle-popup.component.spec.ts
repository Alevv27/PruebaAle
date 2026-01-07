import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcesoDetallePopupComponent } from './proceso-detalle-popup.component';

describe('ProcesoDetallePopupComponent', () => {
  let component: ProcesoDetallePopupComponent;
  let fixture: ComponentFixture<ProcesoDetallePopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProcesoDetallePopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProcesoDetallePopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
