import { app, powerMonitor, screen } from 'electron';

export class SystemService {
  constructor() {
    this.initializePowerMonitor();
  }

  private initializePowerMonitor(): void {
    // Monitor system power events
    powerMonitor.on('suspend', () => {
      console.log('System is going to sleep');
    });

    powerMonitor.on('resume', () => {
      console.log('System has resumed');
    });

    powerMonitor.on('on-ac', () => {
      console.log('System is on AC power');
    });

    powerMonitor.on('on-battery', () => {
      console.log('System is on battery power');
    });
  }

  getScreenInfo() {
    const displays = screen.getAllDisplays();
    return displays.map((display) => ({
      id: display.id,
      bounds: display.bounds,
      workArea: display.workArea,
      scaleFactor: display.scaleFactor,
      rotation: display.rotation,
      isPrimary: display.id === screen.getPrimaryDisplay().id,
    }));
  }

  async getSystemMetrics() {
    return {
      powerSource: powerMonitor.isOnBatteryPower() ? 'battery' : 'ac',
      idleTime: powerMonitor.getSystemIdleTime(),
      displays: this.getScreenInfo(),
    };
  }
}

