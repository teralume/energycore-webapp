import {
  ApplicationConfig,
  APP_INITIALIZER,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';

import { provideTranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';

import { routes } from './app.routes';
import { environment } from '../environments/environment';
import { API_BASE_URL } from './shared/infrastructure/api/api-config';
import { authInterceptor } from './shared/application/interceptors/auth.interceptor';
import { IamFacade } from './iam/application/services/iam.facade';
import { AuthSessionService } from './shared/application/services/auth-session.service';
import { UiPreferencesService } from './shared/application/services/ui-preferences.service';
import { DEFAULT_LANGUAGE } from './shared/infrastructure/constants/app-language';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])),

    {
      provide: APP_INITIALIZER,
      multi: true,
      deps: [IamFacade, AuthSessionService, UiPreferencesService],
      useFactory: (iam: IamFacade, session: AuthSessionService, preferences: UiPreferencesService) =>
        async () => {
          await iam.restoreSession();
          if (session.isAuthenticated()) await preferences.loadRemotePreferences();
        },
    },

    {
      provide: API_BASE_URL,
      useValue: environment.apiBaseUrl,
    },

    // PRUEBA FLUJO
    provideTranslateService({
      loader: provideTranslateHttpLoader({
        prefix: '/assets/i18n/',
        suffix: '.json',
      }),
      fallbackLang: DEFAULT_LANGUAGE,
      lang: DEFAULT_LANGUAGE,
    }),
  ],
};
