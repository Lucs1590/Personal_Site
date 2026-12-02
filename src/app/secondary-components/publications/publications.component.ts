import { Component, OnInit, AfterViewInit, ElementRef, Renderer2, OnDestroy, ChangeDetectorRef, inject, ChangeDetectionStrategy } from '@angular/core';
import { firstValueFrom, Subject, takeUntil } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { Publication } from 'src/app/models/publication.model';
import { ApiService } from 'src/app/services/api.service';
import { UtilsService } from 'src/app/services/utils.service';
import { SeoService } from 'src/app/services/seo.service';
import { NavbarComponent } from '../navbar/navbar.component';
import { TranslateDirective } from '@ngx-translate/core';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { DisableWhenOfflineDirective } from '../../services/disable-when-offline.directive';
import { FormsModule } from '@angular/forms';
import { NgClass, TitleCasePipe, DatePipe } from '@angular/common';

@Component({
  selector: 'app-publications',
  templateUrl: './publications.component.html',
  styleUrls: ['./publications.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NavbarComponent, TranslateDirective, FaIconComponent, DisableWhenOfflineDirective, FormsModule, NgClass, TitleCasePipe, DatePipe]
})
export class PublicationsComponent implements OnInit, AfterViewInit, OnDestroy {
  private cdr = inject(ChangeDetectorRef);
  private apiService = inject(ApiService);
  private activatedRoute = inject(ActivatedRoute);
  private elementRef = inject(ElementRef);
  private utilsService = inject(UtilsService);
  private renderer = inject(Renderer2);
  private seoService = inject(SeoService);

  blogPublications: Publication[] = [];
  sciPublications: Publication[] = [];
  filteredSciPublications: Publication[] = [];
  loading = false;
  scholarImage: string = '../../../assets/img/icons/google-scholar1.svg';
  selectedYear = 'all';
  selectedType = 'all';
  availableYears: number[] = [];
  availableTypes: string[] = [];

  private readonly destroy$ = new Subject<void>();

  async ngOnInit(): Promise<void> {
    this.loading = false;
    this.updateSeoMetadata();
    this.getSciPublications();
    await this.getBlogPublications();
    this.filterPublications();
  }

  private updateSeoMetadata(): void {
    this.seoService.updateMetadata({
      title: 'Lucas Brito - Publications | Research Papers & Blog Articles',
      description: 'Browse Lucas Brito\'s scientific publications, research papers, and blog articles on AI, Machine Learning, Computer Vision, and Data Science.',
      keywords: 'Lucas Brito Publications, Research Papers, Scientific Articles, Machine Learning Research, AI Research, Computer Vision Papers'
    });
  }

  ngAfterViewInit(): void {
    const contentElement = this.elementRef.nativeElement.querySelector('.container-fluid');
    setTimeout(() => {
      this.loading = !!contentElement && contentElement.innerHTML.trim() !== '';
      this.cdr.detectChanges();
      this.modifyLinks();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public defineIconImage(event: MouseEvent | null): void {
    if (event?.type === 'mouseover') {
      this.scholarImage = '../../../assets/img/icons/google-scholar2.svg';
    } else {
      this.scholarImage = '../../../assets/img/icons/google-scholar1.svg';
    }
  }

  async getBlogPublications(): Promise<void> {
    try {
      const publications = await firstValueFrom(this.apiService.getAllPublications());
      this.blogPublications = publications
        .map((publication: Publication) => {
          if (publication.url) {
            publication.url = this.utilsService.addUtmParameters(publication.url);
          }

          // Try common date fields returned by different APIs / payloads
          const anyPub = publication as any;
          const rawDate: any =
            anyPub.publicationDate ??
            anyPub.date ??
            anyPub.publishedAt ??
            anyPub.createdAt ??
            anyPub.pubDate ??
            anyPub.isoDate ??
            undefined;

          if (rawDate !== undefined && rawDate !== null && rawDate !== '') {
            const parsed = rawDate instanceof Date ? rawDate : new Date(rawDate);
            publication.publicationDate = Number.isNaN(parsed.getTime()) ? undefined : parsed;
          } else {
            publication.publicationDate = undefined;
          }

          return publication;
        })
        .sort((a: Publication, b: Publication) => {
          const aTime = a.publicationDate instanceof Date ? a.publicationDate.getTime() : 0;
          const bTime = b.publicationDate instanceof Date ? b.publicationDate.getTime() : 0;
          return bTime - aTime;
        });


      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error fetching blog publications:', error);
      this.blogPublications = [];
    }
  }

  getSciPublications(): void {
    const publications = this.apiService.getAllSciPublications();
    this.sciPublications = publications;
    const parser = new DOMParser();

    this.sciPublications.forEach((publication) => {
      const desc = publication.description || '';
      const parsedDescription = parser.parseFromString(desc, 'text/html');
      const sanitizedDescription = this.sanitizeHTML(parsedDescription.body.textContent || '');
      publication.description = sanitizedDescription.slice(0, 152) + '..</p>';
    });

    this.availableYears = [...new Set(this.sciPublications.map(p => p.year).filter((y): y is number => y !== undefined))].sort((a, b) => b - a);
    this.availableTypes = [...new Set(this.sciPublications.map(p => p.type).filter((t): t is string => t !== undefined))].sort((a, b) => b.localeCompare(a));
    this.applyFilters();
  }

  applyFilters(): void {
    this.filteredSciPublications = this.sciPublications.filter(pub => {
      const yearMatch = this.selectedYear === 'all' || pub.year === parseInt(this.selectedYear, 10);
      const typeMatch = this.selectedType === 'all' || pub.type === this.selectedType;
      return yearMatch && typeMatch;
    });
  }

  onYearChange(year: string): void {
    this.selectedYear = year;
    this.applyFilters();
  }

  onTypeChange(type: string): void {
    this.selectedType = type;
    this.applyFilters();
  }

  sanitizeHTML(html: string): string {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent || '';
  }

  filterPublications(): void {
    this.activatedRoute.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        const searchQuery = params['search']?.toLowerCase();
        if (!searchQuery) return;

        this.blogPublications = this.blogPublications.filter(publication =>
          (publication.title || '').toLowerCase().includes(searchQuery) ||
          (publication.description || '').toLowerCase().includes(searchQuery)
        );

        this.sciPublications = this.sciPublications.filter(publication =>
          (publication.title || '').toLowerCase().includes(searchQuery) ||
          (publication.description || '').toLowerCase().includes(searchQuery)
        );
      });
  }

  private modifyLinks(): void {
    const links = this.elementRef.nativeElement.querySelectorAll('a');
    links.forEach((link: HTMLAnchorElement) => {
      const href = link.getAttribute('href');
      if (href) {
        const modifiedHref = this.utilsService.addUtmParameters(href);
        this.renderer.setAttribute(link, 'href', modifiedHref);
      }
    });
  }

  trackByPublicationId(index: number, publication: Publication): string {
    return publication.url || publication.title || index.toString();
  }

  trackByYear(index: number, year: number): number {
    return year;
  }

  trackByType(index: number, type: string): string {
    return type;
  }
}
