import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfigurarParametroComponent } from './configurar-parametro.component';

describe('ConfigurarParametroComponent', () => {
  let component: ConfigurarParametroComponent;
  let fixture: ComponentFixture<ConfigurarParametroComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ConfigurarParametroComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfigurarParametroComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
