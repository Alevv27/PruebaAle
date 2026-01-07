import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EnviarDocumentoComponent } from './enviar-documento.component';

describe('EnviarDocumentoComponent', () => {
  let component: EnviarDocumentoComponent;
  let fixture: ComponentFixture<EnviarDocumentoComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EnviarDocumentoComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EnviarDocumentoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
