import { vi } from 'vitest';
import { EnergyFilterFormComponent } from './energy-filter-form.component';

describe('energy history date filter', () => {
  it('clears both bounds and tells the page to restore unfiltered readings', () => {
    const form = new EnergyFilterFormComponent();
    const reset = vi.fn();
    const range = vi.fn();
    form.resetRequested.subscribe(reset);
    form.rangeChanged.subscribe(range);
    form.startDate = '2026-01-01';
    form.endDate = '2026-01-02';
    form.onReset();
    expect([form.startDate, form.endDate]).toEqual(['', '']);
    expect(reset).toHaveBeenCalledTimes(1);
    expect(range).not.toHaveBeenCalled();
  });
});
