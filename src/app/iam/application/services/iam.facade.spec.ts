import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_BASE_URL } from '../../../shared/infrastructure/api/api-config';
import { IamFacade } from './iam.facade';

describe('sign-in email validation', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [
    provideRouter([]), provideHttpClient(), provideHttpClientTesting(),
    { provide: API_BASE_URL, useValue: '/api/v1' },
  ] }));

  it.each(['@site.test', 'a@site', 'a@b@c.test', 'a b@site.test', 'a@site.', 'a@.test'])(
    'rejects the invalid address %s before calling the API', async email => {
      const iam = TestBed.inject(IamFacade);
      expect(await iam.signIn({ email, password: 'fixture' })).toBe(false);
      expect(iam.error()).toBe('auth.invalidEmail');
      TestBed.inject(HttpTestingController).verify();
    },
  );

  it('accepts a multi-label domain before checking the password', async () => {
    const iam = TestBed.inject(IamFacade);
    expect(await iam.signIn({ email: '  test@sub.example.org  ', password: '' })).toBe(false);
    expect(iam.error()).toBe('auth.signInError');
    TestBed.inject(HttpTestingController).verify();
  });
});
