import { ConsumptionReport } from '../model/consumption-report.entity';
import { ReportSummaryService } from './report-summary.service';

describe('ReportSummaryService', () => {
  const summary = new ReportSummaryService();
  function weeklyReport(id: number, highestWatts: number): ConsumptionReport {
    return new ConsumptionReport({ id, userId: 1, title: 'Semana ' + id, period: 'WEEKLY',
      totalWatts: 250, averageWatts: 50, highestWatts, startDate: '2026-11-01',
      endDate: '2026-11-07', generatedAt: '2026-11-08' });
  }

  it('returns no peak when the report set is empty', () => {
    expect(summary.findHighestReport([])).toBeNull();
  });

  it('keeps the earliest report with the maximum recorded power', () => {
    const firstPeak = weeklyReport(2, 100);
    expect(summary.findHighestReport([weeklyReport(1, 30), firstPeak, weeklyReport(3, 100)]))
      .toBe(firstPeak);
  });
});
