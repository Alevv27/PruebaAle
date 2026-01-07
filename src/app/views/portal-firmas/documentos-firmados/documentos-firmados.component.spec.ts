import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumentosFirmadosComponent } from './documentos-firmados.component';

describe('DocumentosFirmadosComponent', () => {
  let component: DocumentosFirmadosComponent;
  let fixture: ComponentFixture<DocumentosFirmadosComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DocumentosFirmadosComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DocumentosFirmadosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
