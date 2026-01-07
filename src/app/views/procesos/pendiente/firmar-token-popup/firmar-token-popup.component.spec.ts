import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FirmarTokenPopupComponent } from './firmar-token-popup.component';

describe('FirmarTokenPopupComponent', () => {
  let component: FirmarTokenPopupComponent;
  let fixture: ComponentFixture<FirmarTokenPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FirmarTokenPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FirmarTokenPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
