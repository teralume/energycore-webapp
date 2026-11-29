import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { API_BASE_URL } from '../../infrastructure/api/api-config';
import { UiPreferencesService } from './ui-preferences.service';

describe('UiPreferencesService', () => {
  it('loads the saved preferences and only writes after a user changes them', async () => {
    localStorage.setItem('energycore_theme', 'light');
    try {
      TestBed.configureTestingModule({ providers: [
        provideTranslateService(), provideHttpClient(), provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: '/api/v1' },
      ] });
      const preferences = TestBed.inject(UiPreferencesService);
      const http = TestBed.inject(HttpTestingController);
      const endpoint = '/api/v1/users/me/ui-preferences';
      const load = preferences.loadRemotePreferences();
      http.expectOne({ method: 'GET', url: endpoint }).flush({ language: 'pt', theme: 'dark' });
      await load;
      TestBed.tick();
      expect(preferences.currentLanguage()).toBe('pt');
      expect(preferences.isDarkMode()).toBe(true);
      http.expectNone({ method: 'PUT', url: endpoint });
      preferences.setLanguage('es');
      const language = http.expectOne({ method: 'PUT', url: endpoint });
      expect(language.request.body).toEqual({ language: 'es', theme: 'dark' });
      language.flush(language.request.body);
      preferences.setTheme('light');
      const theme = http.expectOne({ method: 'PUT', url: endpoint });
      expect(theme.request.body).toEqual({ language: 'es', theme: 'light' });
      theme.flush(theme.request.body);
      http.verify();
    } finally {
      localStorage.clear();
    }
  });
});
