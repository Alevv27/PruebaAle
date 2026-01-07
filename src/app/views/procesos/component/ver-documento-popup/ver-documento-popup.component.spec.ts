import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { VerDocumentoPopupComponent } from './ver-documento-popup.component';

describe('VerDocumentoPopupComponent', () => {
  let component: VerDocumentoPopupComponent;
  let fixture: ComponentFixture<VerDocumentoPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ VerDocumentoPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(VerDocumentoPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
