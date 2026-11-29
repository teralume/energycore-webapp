import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { AppDropdownComponent } from './app-dropdown.component';

@Component({
  imports: [AppDropdownComponent],
  template: `
    <label for="{{ room.triggerId }}">Habitación</label>
    <app-dropdown #room />
    <label for="{{ device.triggerId }}">Dispositivo</label>
    <app-dropdown #device />
  `,
})
class DropdownLabelsHost {}

describe('AppDropdownComponent labels', () => {
  it('associates each visible label with its own native trigger button', async () => {
    await TestBed.configureTestingModule({
      imports: [DropdownLabelsHost],
      providers: [provideRouter([]), provideTranslateService()],
    }).compileComponents();
    const fixture = TestBed.createComponent(DropdownLabelsHost);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    const labels = host.querySelectorAll('label');
    const buttons = host.querySelectorAll('button.dropdown__trigger');
    expect(buttons.length).toBe(2);
    expect(labels[0].control).toBe(buttons[0]);
    expect(labels[1].control).toBe(buttons[1]);
    expect(buttons[0].id).not.toBe(buttons[1].id);
  });
});
