import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FirmarHsmPopupComponent } from './firmar-hsm-popup.component';

describe('FirmarHsmPopupComponent', () => {
  let component: FirmarHsmPopupComponent;
  let fixture: ComponentFixture<FirmarHsmPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FirmarHsmPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FirmarHsmPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
