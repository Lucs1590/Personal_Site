import { TestBed, waitForAsync } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AppComponent } from './app.component';
import { CanonicalService } from './services/canonical.service';
import { SeoService } from './services/seo.service';
import { TranslateModule } from '@ngx-translate/core';
import { ThemeService } from './services/theme.service';
import { provideMockUtilsService } from './testing/fontawesome-test-setup';

describe('AppComponent', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        RouterModule.forRoot([]),
        TranslateModule.forRoot()
      ],
      declarations: [AppComponent],
      providers: [
        CanonicalService,
        SeoService,
        ThemeService,
        provideMockUtilsService()
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();
  }));

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.debugElement.componentInstance;
    expect(app).toBeTruthy();
  });

  // it(`should have as title 'personal-site'`, () => {
  //   const fixture = TestBed.createComponent(AppComponent);
  //   const app = fixture.debugElement.componentInstance;
  //   expect(app.title).toEqual('personal-site');
  // });
});
