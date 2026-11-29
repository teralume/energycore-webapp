import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { EnergyDashboardPageComponent } from './energy-monitoring/presentation/pages/energy-dashboard/energy-dashboard-page.component';
import { API_BASE_URL } from './shared/infrastructure/api/api-config';
import { ActiveWorkplaceContextService } from './workplace/application/services/active-workplace-context.service';
import { WorkplaceFacade } from './workplace/application/services/workplace.facade';
import { DeviceAssignment } from './workplace/domain/model/device-assignment.entity';
import { LocationsPageComponent } from './workplace/presentation/pages/locations/locations-page.component';

describe('ShiftTech audit', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [provideRouter([]), provideTranslateService(), provideHttpClient(), provideHttpClientTesting(),
      {provide: API_BASE_URL, useValue: '/api/v1'}],
  }));
  afterEach(() => { vi.restoreAllMocks(); localStorage.clear(); });

  it('W-01 shows the required name inside the open dialog and avoids submitting whitespace', async () => {
    const fixture = TestBed.createComponent(LocationsPageComponent);
    const page = fixture.componentInstance;
    vi.spyOn(page, 'ngOnInit').mockImplementation(() => undefined);
    const submit = vi.spyOn(TestBed.inject(WorkplaceFacade), 'createLocation');
    page.openCreateModal();
    page.name = '   ';
    page.address = 'Lima';
    await page.createLocation();
    fixture.detectChanges();
    const name = fixture.nativeElement.querySelector('input[name="name"]') as HTMLInputElement;
    expect(name.getAttribute('aria-invalid')).toBe('true');
    const error = fixture.nativeElement.querySelector('#' + name.getAttribute('aria-describedby'));
    expect(error.textContent).toContain('workplace.nameRequired');
    expect(submit).not.toHaveBeenCalled();
  });

  it.each([null, 7])('W-02 distinguishes room assignment %s when the dashboard has no readings', roomId => {
    localStorage.setItem('energycore_theme', 'light');
    const context = TestBed.inject(ActiveWorkplaceContextService);
    context.setActiveLocation(1);
    const assignments = vi.spyOn(TestBed.inject(WorkplaceFacade), 'getCurrentDeviceAssignmentsForLocation')
      .mockReturnValue([new DeviceAssignment({id: 1, deviceId: 2, locationId: 1, roomId, userId: 1, assignedAt: '2026-11-29'})]);
    const fixture = TestBed.createComponent(EnergyDashboardPageComponent);
    expect(fixture.componentInstance.hasAssignedRoom()).toBe(roomId !== null);
    expect(assignments).toHaveBeenCalledWith(1);
  });
});
