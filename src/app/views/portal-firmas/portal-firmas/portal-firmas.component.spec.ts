import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PortalFirmasComponent } from './portal-firmas.component';

describe('PortalFirmasComponent', () => {
  let component: PortalFirmasComponent;
  let fixture: ComponentFixture<PortalFirmasComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PortalFirmasComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PortalFirmasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
