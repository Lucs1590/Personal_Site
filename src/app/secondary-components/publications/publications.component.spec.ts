import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, Params } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import { ApiService } from 'src/app/services/api.service';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';

import { PublicationsComponent } from './publications.component';
import { provideMockUtilsService, registerFontAwesomeTestIcons } from '../../testing/fontawesome-test-setup';

describe('PublicationsComponent', () => {
  let component: PublicationsComponent;
  let fixture: ComponentFixture<PublicationsComponent>;
  let mockApiService: Partial<ApiService>;
  let mockActivatedRoute: { queryParams: BehaviorSubject<Params> };

  beforeEach(async () => {
    mockApiService = {
      getAllPublications: jasmine.createSpy().and.returnValue(of([
        { title: 'Test Blog Publication', categories: ['test'], publicationDate: new Date() }
      ])),
      getAllSciPublications: jasmine.createSpy().and.returnValue([
        { title: 'Test Sci Publication', categories: ['test'], publicationDate: new Date() }
      ])
    };

    mockActivatedRoute = {
      queryParams: new BehaviorSubject<Params>({})
    };

    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot(), PublicationsComponent],
      providers: [
        { provide: ApiService, useValue: mockApiService },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        provideMockUtilsService(),
        provideHttpClient(withXhr(), withInterceptorsFromDi()),
        provideHttpClientTesting()
      ]
    }).compileComponents();
  });

  beforeEach(async () => {
    registerFontAwesomeTestIcons();
    fixture = TestBed.createComponent(PublicationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should filter publications by query string when present', () => {
    mockActivatedRoute.queryParams.next({ search: 'test' });
    fixture.detectChanges();

    expect(component.blogPublications.length).toBe(1);
    expect(component.sciPublications.length).toBe(1);
    expect(component.blogPublications[0].title).toContain('Test Blog Publication');
    expect(component.sciPublications[0].title).toContain('Test Sci Publication');
  });

  it('should not filter publications when query string is absent', () => {
    mockActivatedRoute.queryParams.next({});
    fixture.detectChanges();

    expect(component.blogPublications.length).toBe(1);
    expect(component.sciPublications.length).toBe(1);
  });

  it('should display "no publications found" message when no publications match the search criteria', () => {
    mockActivatedRoute.queryParams.next({ search: 'nonexistent' });
    fixture.detectChanges();

    expect(component.blogPublications.length).toBe(0);
    expect(component.sciPublications.length).toBe(0);
  });
});
