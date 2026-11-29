import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { Device } from '../../../domain/model/device.entity';
import { DeviceListComponent } from './device-list.component';

describe('device list power controls', () => {
  it('forwards a card click with the corresponding device', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideTranslateService()] });
    const fixture = TestBed.createComponent(DeviceListComponent);
    const device = new Device({ id: 11, userId: 1, name: 'Luz', type: 'LIGHT',
      status: 'OFF', powerWatts: 12, createdAt: '2026-11-01' });
    fixture.componentRef.setInput('devices', [device]);
    fixture.componentRef.setInput('canControlDevices', true);
    const toggle = vi.fn();
    fixture.componentInstance.toggleRequested.subscribe(toggle);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('app-device-card app-button button');
    expect(button).toBeTruthy();
    button.click();
    expect(toggle).toHaveBeenCalledExactlyOnceWith(device);
  });
});
