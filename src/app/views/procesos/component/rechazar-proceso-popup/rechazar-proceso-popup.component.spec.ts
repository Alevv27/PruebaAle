import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RechazarProcesoPopupComponent } from './rechazar-proceso-popup.component';

describe('RechazarProcesoPopupComponent', () => {
  let component: RechazarProcesoPopupComponent;
  let fixture: ComponentFixture<RechazarProcesoPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RechazarProcesoPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RechazarProcesoPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
