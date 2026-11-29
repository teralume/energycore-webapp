import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { ConsumptionReport } from '../../../domain/model/consumption-report.entity';
import { UiPreferencesService } from '../../../../shared/application/services/ui-preferences.service';
import { ReportCardComponent } from './report-card.component';

describe('consumption report titles', () => {
  it.each([
    ['Sede norte | 2026-11-01 / 2026-11-07', 'Sede norte'],
    ['Piso 2 | 01/11/2026 / 07/11/2026', 'Piso 2'],
    ['Laboratorio | tarde', 'Laboratorio | tarde'],
  ])('displays %s as %s', (title, expected) => {
    TestBed.configureTestingModule({ providers: [provideTranslateService(),
      { provide: UiPreferencesService, useValue: { currentLanguage: () => 'es' } }] });
    const fixture = TestBed.createComponent(ReportCardComponent);
    const report = new ConsumptionReport({ id: 1, userId: 1, title, period: 'WEEKLY',
      totalWatts: 100, averageWatts: 50, highestWatts: 75, startDate: '2026-11-01',
      endDate: '2026-11-07', generatedAt: '2026-11-08' });
    fixture.componentRef.setInput('report', report);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(expected);
    expect(fixture.componentInstance.getCleanTitle()).toBe(expected);
  });
});
