import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideGfk, provideGfkIcons, withMaterialSymbols } from '@gic-forge-kit/ngx';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideGfk({ theme: 'light' }),
    provideGfkIcons(withMaterialSymbols()),
  ],
};
