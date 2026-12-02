import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';

import { IconesComponent } from './icones.component';
import { provideMockUtilsService, registerFontAwesomeTestIcons } from '../../testing/fontawesome-test-setup';

describe('IconesComponent', () => {
  let component: IconesComponent;
  let fixture: ComponentFixture<IconesComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot(), IconesComponent],
      providers: [provideMockUtilsService()]
    }).compileComponents();
  }));

  beforeEach(() => {
    registerFontAwesomeTestIcons();
    fixture = TestBed.createComponent(IconesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
