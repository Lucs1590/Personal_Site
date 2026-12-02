import { TestBed } from '@angular/core/testing';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import {
  faDev,
  faFacebookF,
  faGithub,
  faInstagram,
  faLinkedin,
  faMedium,
  faResearchgate,
  faStackOverflow,
  faTwitter,
  faWhatsapp
} from '@fortawesome/free-brands-svg-icons';
import {
  faBookmark,
  faBookOpen,
  faCalendar,
  faEnvelope,
  faFilePdf,
  faInfoCircle,
  faLink,
  faMoon,
  faSun
} from '@fortawesome/free-solid-svg-icons';
import { UtilsService } from '../services/utils.service';

export function registerFontAwesomeTestIcons(): void {
  TestBed.inject(FaIconLibrary).addIcons(
    faDev,
    faFacebookF,
    faGithub,
    faInstagram,
    faLinkedin,
    faMedium,
    faResearchgate,
    faStackOverflow,
    faTwitter,
    faWhatsapp,
    faBookmark,
    faBookOpen,
    faCalendar,
    faEnvelope,
    faFilePdf,
    faInfoCircle,
    faLink,
    faMoon,
    faSun
  );
}

export function provideMockUtilsService() {
  const service = jasmine.createSpyObj<UtilsService>(
    'UtilsService',
    ['setLanguage', 'useLanguage', 'addUtmParameters', 'goHome'],
    { currentLang: 'en' }
  );
  service.setLanguage.and.resolveTo();
  service.addUtmParameters.and.callFake(url => url);

  return { provide: UtilsService, useValue: service };
}
