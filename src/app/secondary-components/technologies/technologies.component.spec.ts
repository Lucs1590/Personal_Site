import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { TechnologiesComponent } from './technologies.component';

describe('TechnologiesComponent', () => {
  let component: TechnologiesComponent;
  let fixture: ComponentFixture<TechnologiesComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TechnologiesComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    Object.defineProperty(globalThis, 'particlesJS', {
      configurable: true,
      value: { load: jasmine.createSpy('load') }
    });
    fixture = TestBed.createComponent(TechnologiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
