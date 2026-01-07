import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfiguracionDefectoComponent } from './configuracion-defecto.component';

describe('ConfiguracionDefectoComponent', () => {
  let component: ConfiguracionDefectoComponent;
  let fixture: ComponentFixture<ConfiguracionDefectoComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ConfiguracionDefectoComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfiguracionDefectoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
