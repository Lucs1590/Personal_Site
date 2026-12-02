import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, Params } from '@angular/router';
import { Observable, of } from 'rxjs';
import { ApiService } from 'src/app/services/api.service';
import { HttpClient, HttpHandler, provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';

import { PublicationsComponent } from './publications.component';

describe('PublicationsComponent', () => {
  let component: PublicationsComponent;
  let fixture: ComponentFixture<PublicationsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [PublicationsComponent],
      providers: [HttpClient, HttpHandler]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PublicationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

describe('PublicationsComponent', () => {
  let component: PublicationsComponent;
  let fixture: ComponentFixture<PublicationsComponent>;
  let mockApiService: Partial<ApiService>;
  let mockActivatedRoute: { queryParams: Observable<Params> };

  beforeEach(waitForAsync(() => {
    mockApiService = {
      getAllPublications: jasmine.createSpy().and.returnValue(of([
        { title: 'Test Blog Publication', categories: ['test'], publicationDate: new Date() }
      ])),
      getAllSciPublications: jasmine.createSpy().and.returnValue([
        { title: 'Test Sci Publication', categories: ['test'], publicationDate: new Date() }
      ])
    };

    mockActivatedRoute = {
      queryParams: of({})
    };

    TestBed.configureTestingModule({
      imports: [PublicationsComponent],
      providers: [
        { provide: ApiService, useValue: mockApiService },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        provideHttpClient(withXhr(), withInterceptorsFromDi()),
        provideHttpClientTesting()
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PublicationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should filter publications by query string when present', () => {
    mockActivatedRoute.queryParams = of({ search: 'test' });
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.blogPublications.length).toBe(1);
    expect(component.sciPublications.length).toBe(1);
    expect(component.blogPublications[0].title).toContain('Test Blog Publication');
    expect(component.sciPublications[0].title).toContain('Test Sci Publication');
  });

  it('should not filter publications when query string is absent', () => {
    mockActivatedRoute.queryParams = of({});
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.blogPublications.length).toBe(1);
    expect(component.sciPublications.length).toBe(1);
  });

  it('should display "no publications found" message when no publications match the search criteria', () => {
    mockActivatedRoute.queryParams = of({ search: 'nonexistent' });
    component.ngOnInit();
    fixture.detectChanges();

    expect(component.blogPublications.length).toBe(0);
    expect(component.sciPublications.length).toBe(0);
  });
});
