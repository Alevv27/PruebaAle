import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PersonalPopupComponent } from './personal-popup.component';

describe('PersonalPopupComponent', () => {
  let component: PersonalPopupComponent;
  let fixture: ComponentFixture<PersonalPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PersonalPopupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PersonalPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
