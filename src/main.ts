import { provideZoneChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  RouteReuseStrategy,
  provideRouter,
  withPreloading,
  PreloadAllModules,
} from '@angular/router';
import {
  IonicRouteStrategy,
  provideIonicAngular,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';

import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';

// Ion Icons
import {
  logoIonic,
  addOutline,
  createOutline,
  trashOutline,
  closeOutline,
  settingsOutline,
  checkmarkDoneOutline,
} from 'ionicons/icons';

addIcons({
  'logo-ionic': logoIonic,
  add: addOutline,
  'create-outline': createOutline,
  'trash-outline': trashOutline,
  'close-outline': closeOutline,
  'settings-outline': settingsOutline,
  'checkmark-done-outline': checkmarkDoneOutline,
});

bootstrapApplication(AppComponent, {
  providers: [
    provideZoneChangeDetection(),
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    provideRouter(routes, withPreloading(PreloadAllModules)),
  ],
});
