import { BrowserModule } from '@angular/platform-browser';
import { NgModule, inject } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';

import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
registerLocaleData(localePt, 'pt');
registerLocaleData(localePt, 'pt-BR');

import { FontAwesomeModule, FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { faInfoCircle, faCalendar, faLink, faBookOpen, faFilePdf, faBookmark, faEnvelope, faMoon, faSun } from '@fortawesome/free-solid-svg-icons';
import { faGithub, faMedium, faDev, faResearchgate, faStackOverflow, faTwitter, faLinkedin, faInstagram, faFacebookF, faWhatsapp } from '@fortawesome/free-brands-svg-icons';

import { TranslateModule } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';

import { NgOptimizedImage } from '@angular/common';
import { NgxUiLoaderModule, NgxUiLoaderConfig } from 'ngx-ui-loader';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HomeComponent } from './home/home.component';
import { SeparadorComponent } from './separador/separador.component';
import { MHomeComponent } from './m-home/m-home.component';
import { IconesComponent } from './secondary-components/icones/icones.component';
import { PublicationsComponent } from './secondary-components/publications/publications.component';
import { TechnologiesComponent } from './secondary-components/technologies/technologies.component';
import { RecommendationsComponent } from './secondary-components/recommendations/recommendations.component';
import { NotFoundComponent } from './secondary-components/not-found/not-found.component';
import { NavbarComponent } from './secondary-components/navbar/navbar.component';
import { PortfolioComponent } from './portfolio/portfolio.component';
import { ProjectDetailComponent } from './secondary-components/project-detail/project-detail.component';
import { DisableWhenOfflineDirective } from './services/disable-when-offline.directive';
import { CookieService } from 'ngx-cookie-service';
import { OfflineModalComponent } from './secondary-components/offline-modal/offline-modal.component';
import { PrivacyPolicyComponent } from './secondary-components/privacy-policy/privacy-policy.component';
import { FooterComponent } from './secondary-components/footer/footer.component';
import { ScrollService } from './services/scroll.service';
import { BooksComponent } from './secondary-components/books/books.component';
import { PresentationsComponent } from './secondary-components/presentations/presentations.component';
import { ContactComponent } from './secondary-components/contact/contact.component';

const ngxLoaderUiConfig: NgxUiLoaderConfig = {
  bgsColor: '#e69c24',
  bgsOpacity: 0.5,
  bgsPosition: 'bottom-right',
  bgsSize: 60,
  bgsType: 'ball-spin-clockwise',
  blur: 11,
  delay: 0,
  fastFadeOut: true,
  fgsColor: '#e69c24',
  fgsPosition: 'center-center',
  fgsSize: 50,
  fgsType: 'three-bounce',
  gap: 24,
  logoPosition: 'center-center',
  logoSize: 120,
  logoUrl: '',
  masterLoaderId: 'master',
  overlayBorderRadius: '0',
  overlayColor: 'rgba(100, 100, 100, 0.9)',
  pbColor: 'red',
  pbDirection: 'ltr',
  pbThickness: 3,
  hasProgressBar: false,
  text: '',
  textColor: '#FFFFFF',
  textPosition: 'center-center',
  maxTime: -1,
  minTime: 300
};

@NgModule({
  declarations: [AppComponent],
  bootstrap: [AppComponent],
  imports: [
    BrowserModule,
    FormsModule,
    ReactiveFormsModule,
    NgOptimizedImage,
    NgxUiLoaderModule.forRoot(ngxLoaderUiConfig),
    TranslateModule.forRoot({
      fallbackLang: 'en',
      loader: provideTranslateHttpLoader({ prefix: "./assets/i18n/", suffix: ".json" }),
    }),
    FontAwesomeModule,
    AppRoutingModule,
    DisableWhenOfflineDirective,
    HomeComponent,
    SeparadorComponent,
    MHomeComponent,
    IconesComponent,
    OfflineModalComponent,
    PublicationsComponent,
    TechnologiesComponent,
    RecommendationsComponent,
    NotFoundComponent,
    NavbarComponent,
    PortfolioComponent,
    ProjectDetailComponent,
    PrivacyPolicyComponent,
    FooterComponent,
    BooksComponent,
    PresentationsComponent,
    ContactComponent
  ],
  providers: [CookieService, provideHttpClient(withXhr(), withInterceptorsFromDi()), ScrollService]
})
export class AppModule {
  constructor() {
    const library = inject(FaIconLibrary);

    library.addIcons(
      faInfoCircle,
      faCalendar,
      faLink,
      faBookOpen,
      faFilePdf,
      faBookmark,
      faEnvelope,
      faMoon,
      faSun,
      faGithub,
      faMedium,
      faDev,
      faResearchgate,
      faStackOverflow,
      faTwitter,
      faLinkedin,
      faInstagram,
      faFacebookF,
      faWhatsapp
    );
  }
}
