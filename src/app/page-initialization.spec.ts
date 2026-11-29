import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { API_BASE_URL } from './shared/infrastructure/api/api-config';
import { BillingFacade } from './billing/application/services/billing.facade';
import { DeviceControlFacade } from './device-control/application/services/device-control.facade';
import { EnergyMonitoringFacade } from './energy-monitoring/application/services/energy-monitoring.facade';
import { IamFacade } from './iam/application/services/iam.facade';
import { NotificationsFacade } from './notifications/application/services/notifications.facade';
import { ReportingFacade } from './reporting/application/services/reporting.facade';
import { ServiceManagementFacade } from './service-management/application/services/service-management.facade';
import { WorkplaceFacade } from './workplace/application/services/workplace.facade';
import { BillingHistoryPageComponent } from './billing/presentation/pages/billing-history/billing-history-page.component';
import { PlansPageComponent } from './billing/presentation/pages/plans/plans-page.component';
import { DeviceGroupsPageComponent } from './device-control/presentation/pages/device-groups/device-groups-page.component';
import { DevicesPageComponent } from './device-control/presentation/pages/devices/devices-page.component';
import { OperationModesPageComponent } from './device-control/presentation/pages/operation-modes/operation-modes-page.component';
import { RoutinesPageComponent } from './device-control/presentation/pages/routines/routines-page.component';
import { EnergyDashboardPageComponent } from './energy-monitoring/presentation/pages/energy-dashboard/energy-dashboard-page.component';
import { EnergyHistoryPageComponent } from './energy-monitoring/presentation/pages/energy-history/energy-history-page.component';
import { AccessPageComponent } from './iam/presentation/pages/access/access-page.component';
import { AlertRulesPageComponent } from './notifications/presentation/pages/alert-rules/alert-rules-page.component';
import { AlertsPageComponent } from './notifications/presentation/pages/alerts/alerts-page.component';
import { NotificationPreferencesPageComponent } from './notifications/presentation/pages/notification-preferences/notification-preferences-page.component';
import { EnergyGoalsPageComponent } from './reporting/presentation/pages/energy-goals/energy-goals-page.component';
import { ReportsPageComponent } from './reporting/presentation/pages/reports/reports-page.component';
import { MaintenanceTicketsPageComponent } from './service-management/presentation/pages/maintenance-tickets/maintenance-tickets-page.component';
import { SupportTicketsPageComponent } from './service-management/presentation/pages/support-tickets/support-tickets-page.component';
import { HomePageComponent } from './shared/presentation/pages/home/home-page.component';
import { DeviceAssignmentsPageComponent } from './workplace/presentation/pages/device-assignments/device-assignments-page.component';
import { LocationsPageComponent } from './workplace/presentation/pages/locations/locations-page.component';
import { RoomsPageComponent } from './workplace/presentation/pages/rooms/rooms-page.component';

// The same lifecycle contract applies to every route that loads its data asynchronously.
const pages: Array<[Type<unknown>, string[]]> = [
  [BillingHistoryPageComponent, ['loadBilling']],
  [PlansPageComponent, ['loadBilling']],
  [DeviceGroupsPageComponent, ['loadDeviceControl', 'loadWorkplace']],
  [DevicesPageComponent, ['loadWorkplace']],
  [OperationModesPageComponent, ['loadDeviceControl', 'loadNotifications', 'loadReporting', 'loadWorkplace']],
  [RoutinesPageComponent, ['loadDeviceControl', 'loadWorkplace']],
  [EnergyDashboardPageComponent, ['loadReadings', 'loadWorkplace']],
  [EnergyHistoryPageComponent, ['loadReadings', 'loadWorkplace']],
  [AccessPageComponent, ['loadAccessProfiles']],
  [AlertRulesPageComponent, ['loadNotifications']],
  [AlertsPageComponent, ['loadNotifications']],
  [NotificationPreferencesPageComponent, ['loadNotifications']],
  [EnergyGoalsPageComponent, ['loadDeviceControl', 'loadReporting', 'loadWorkplace']],
  [ReportsPageComponent, ['loadReporting']],
  [MaintenanceTicketsPageComponent, ['loadServiceManagement']],
  [SupportTicketsPageComponent, ['loadServiceManagement']],
  [HomePageComponent, ['loadDeviceControl', 'loadReadings', 'loadNotifications', 'loadReporting', 'loadServiceManagement', 'loadWorkplace']],
  [DeviceAssignmentsPageComponent, ['loadDeviceControl', 'loadWorkplace']],
  [LocationsPageComponent, ['loadWorkplace']],
  [RoomsPageComponent, ['loadWorkplace']],
];

describe('initial route data', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  for (const [page, expectedLoads] of pages) {
    it('waits for the initial data of ' + page.name, async () => {
      localStorage.setItem('energycore_theme', 'light');
      let finish!: () => void;
      const loading = new Promise<void>(resolve => { finish = resolve; });
      const loaders: Record<string, unknown> = {
      loadBilling: vi.spyOn(BillingFacade.prototype, 'loadBilling').mockImplementation(() => loading),
      loadDeviceControl: vi.spyOn(DeviceControlFacade.prototype, 'loadDeviceControl').mockImplementation(() => loading),
      loadReadings: vi.spyOn(EnergyMonitoringFacade.prototype, 'loadReadings').mockImplementation(() => loading),
      loadAccessProfiles: vi.spyOn(IamFacade.prototype, 'loadAccessProfiles').mockImplementation(async () => { await loading; return []; }),
      loadNotifications: vi.spyOn(NotificationsFacade.prototype, 'loadNotifications').mockImplementation(() => loading),
      loadReporting: vi.spyOn(ReportingFacade.prototype, 'loadReporting').mockImplementation(() => loading),
      loadServiceManagement: vi.spyOn(ServiceManagementFacade.prototype, 'loadServiceManagement').mockImplementation(() => loading),
      loadWorkplace: vi.spyOn(WorkplaceFacade.prototype, 'loadWorkplace').mockImplementation(() => loading),
      };
      vi.spyOn(IamFacade.prototype, 'loadManagedUsers').mockResolvedValue([]);
      vi.spyOn(EnergyMonitoringFacade.prototype, 'loadSamplingSeconds').mockResolvedValue(60);
      TestBed.configureTestingModule({
        imports: [page],
        providers: [provideRouter([]), provideTranslateService(), provideHttpClient(),
          provideHttpClientTesting(), { provide: API_BASE_URL, useValue: '/api/v1' }],
      });
      // Isolate route initialization from child components that fetch their own data.
      TestBed.overrideComponent(page, { set: { template: '', imports: [] } });
      const fixture = TestBed.createComponent(page);
      fixture.detectChanges();
      try {
        await new Promise(resolve => setTimeout(resolve, 0));
        expect(fixture.isStable()).toBe(false);
      } finally {
        finish();
      }
      await fixture.whenStable();
      for (const method of expectedLoads) {
        expect(loaders[method]).toHaveBeenCalledTimes(1);
      }
    });
  }
});
