import { Component, Input, OnInit, OnDestroy, inject, ChangeDetectionStrategy } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { FallbackLangChangeEvent, LangChangeEvent, TranslateService, TranslationChangeEvent, TranslateDirective, TranslatePipe } from '@ngx-translate/core';
import { Subject, take, takeUntil } from 'rxjs';
import { PresentationEvent, presentationEvents } from 'src/assets/static_data/presentations';
import { SeoService } from 'src/app/services/seo.service';
import { NavbarComponent } from '../navbar/navbar.component';
import { NgTemplateOutlet, DatePipe } from '@angular/common';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';

@Component({
  selector: 'app-presentations',
  templateUrl: './presentations.component.html',
  styleUrls: ['./presentations.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NavbarComponent, TranslateDirective, NgTemplateOutlet, FaIconComponent, DatePipe, TranslatePipe]
})
export class PresentationsComponent implements OnInit, OnDestroy {
  private seoService = inject(SeoService);
  private sanitizer = inject(DomSanitizer);
  private translate = inject(TranslateService);


  @Input() isEmbedded = false;

  readonly presentations: PresentationEvent[] = [...presentationEvents].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  currentLocale = 'en-US';
  eventNameExists = new Set<number>();
  locationExists = new Set<number>();

  private readonly destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.currentLocale = this.localeFromLang(this.translate.getCurrentLang());
    this.buildEventNameCache();

    this.translate.onLangChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((event: LangChangeEvent) => {
        this.currentLocale = this.localeFromLang(event.lang);
        this.buildEventNameCache();
        if (!this.isEmbedded) {
          this.updateSeoMetadata();
        }
      });

    this.translate.onTranslationChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((_: TranslationChangeEvent) => {
        this.buildEventNameCache();
        if (!this.isEmbedded) {
          this.updateSeoMetadata();
        }
      });

    this.translate.onFallbackLangChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((event: FallbackLangChangeEvent) => {
        if (!this.translate.getCurrentLang()) {
          this.currentLocale = this.localeFromLang(event.lang);
        }
        this.buildEventNameCache();
        if (!this.isEmbedded) {
          this.updateSeoMetadata();
        }
      });

    if (!this.isEmbedded) {
      this.updateSeoMetadata();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private localeFromLang(lang: string): string {
    return lang === 'pt' ? 'pt' : 'en-US';
  }

  private buildEventNameCache(): void {
    const eventNameKeys = this.presentations.map(e => this.itemKey(e, 'eventName'));
    const locationKeys = this.presentations.map(e => this.itemKey(e, 'location'));
    const allKeys = [...eventNameKeys, ...locationKeys];

    this.translate.get(allKeys)
      .pipe(take(1), takeUntil(this.destroy$))
      .subscribe(translations => {
        this.eventNameExists = new Set(
          this.presentations
            .filter(e => {
              const key = this.itemKey(e, 'eventName');
              return translations[key] !== key;
            })
            .map(e => e.id)
        );
        this.locationExists = new Set(
          this.presentations
            .filter(e => {
              const key = this.itemKey(e, 'location');
              return translations[key] !== key;
            })
            .map(e => e.id)
        );
      });
  }

  private updateSeoMetadata(): void {
    this.seoService.updateMetadata({
      title: this.translate.instant('presentations.seo.title'),
      description: this.translate.instant('presentations.seo.description'),
      keywords: this.translate.instant('presentations.seo.keywords')
    });
  }

  getSafeEmbedUrl(videoUrl: string): SafeResourceUrl {
    const raw = this.getRawEmbedUrl(videoUrl);
    return this.sanitizer.bypassSecurityTrustResourceUrl(raw);
  }

  private getRawEmbedUrl(videoUrl: string): string {
    if (!videoUrl) return '';
    const ytMatch = videoUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
    if (ytMatch) {
      return `https://www.youtube.com/embed/${ytMatch[1]}`;
    }
    const vimeoMatch = videoUrl.match(/vimeo\.com\/(\d+)/);
    if (vimeoMatch) {
      return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
    }
    return videoUrl;
  }

  isYouTubeOrVimeo(videoUrl: string): boolean {
    return /youtube\.com|youtu\.be|vimeo\.com/.test(videoUrl);
  }

  itemKey(event: PresentationEvent, field: string): string {
    return `presentations.items.${event.id}.${field}`;
  }

  trackById(index: number, event: PresentationEvent): number {
    return event.id;
  }
}
