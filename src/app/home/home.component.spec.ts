import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { TranslateNoOpLoader, TranslateLoader, TranslateModule, TranslateService } from '@ngx-translate/core';

import { HomeComponent } from './home.component';
import { provideMockUtilsService, registerFontAwesomeTestIcons } from '../testing/fontawesome-test-setup';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslateModule.forRoot({
          loader: {
            provide: TranslateLoader,
            useClass: TranslateNoOpLoader
          }
        }),
        RouterModule.forRoot([]),
        HomeComponent
      ],
      providers: [TranslateService, provideMockUtilsService()]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    registerFontAwesomeTestIcons();
    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
