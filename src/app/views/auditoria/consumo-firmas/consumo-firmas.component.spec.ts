import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsumoFirmasComponent } from './consumo-firmas.component';

describe('ConsumoFirmasComponent', () => {
  let component: ConsumoFirmasComponent;
  let fixture: ComponentFixture<ConsumoFirmasComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ConsumoFirmasComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ConsumoFirmasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
