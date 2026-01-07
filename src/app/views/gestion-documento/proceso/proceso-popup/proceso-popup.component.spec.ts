import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcesoPopupComponent } from './proceso-popup.component';

describe('ProcesoPopupComponent', () => {
  let component: ProcesoPopupComponent;
  let fixture: ComponentFixture<ProcesoPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ProcesoPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ProcesoPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
