import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfigurarFirmaComponent } from './configurar-firma.component';

describe('ConfigurarFirmaComponent', () => {
  let component: ConfigurarFirmaComponent;
  let fixture: ComponentFixture<ConfigurarFirmaComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ConfigurarFirmaComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfigurarFirmaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
