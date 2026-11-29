import { TestBed } from '@angular/core/testing';
import { DraggableBarCarouselComponent } from './draggable-bar-carousel.component';

describe('bar chart details', () => {
  it('toggles the description on its native button while a plain bar stays static', () => {
    const fixture = TestBed.createComponent(DraggableBarCarouselComponent);
    fixture.componentRef.setInput('items', [
      { key: 'office', value: '48 W', caption: 'Oficina', percentage: 48, detail: 'Lectura de la oficina' },
      { key: 'room', value: '12 W', caption: 'Sala', percentage: 12 },
    ]);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const triggers = host.querySelectorAll<HTMLButtonElement>('button[aria-describedby]');
    expect(triggers.length).toBe(1);
    const trigger = triggers[0];
    expect(host.querySelector('[id="' + trigger.getAttribute('aria-describedby') + '"]')?.textContent)
      .toContain('Lectura de la oficina');
    for (const state of ['true', 'false']) {
      trigger.click();
      fixture.detectChanges();
      expect(trigger.getAttribute('aria-pressed')).toBe(state);
    }
  });
});
