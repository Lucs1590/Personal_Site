import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { SeparadorComponent } from './separador.component';
import { SeoService } from '../services/seo.service';
import { provideMockUtilsService, registerFontAwesomeTestIcons } from '../testing/fontawesome-test-setup';

describe('SeparadorComponent', () => {
  let component: SeparadorComponent;
  let fixture: ComponentFixture<SeparadorComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [RouterModule.forRoot([]), TranslateModule.forRoot(), SeparadorComponent],
      providers: [
        { provide: SeoService, useValue: jasmine.createSpyObj('SeoService', ['updateMetadata']) },
        provideMockUtilsService()
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    registerFontAwesomeTestIcons();
    fixture = TestBed.createComponent(SeparadorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
