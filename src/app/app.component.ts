import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AppToolbarComponent } from './shared/app-toolbar/app-toolbar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, AppToolbarComponent],
  template: `
    <app-toolbar></app-toolbar>
    <main class="main-content">
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      height: 100vh;
    }

    .main-content {
      flex: 1;
      overflow: auto;
      padding: 20px;
    }
  `],
})
export class AppComponent {
  title = 'Tag Taxonomy Service';
}
