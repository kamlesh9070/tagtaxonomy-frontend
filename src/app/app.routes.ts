import { Routes } from '@angular/router';
import { TagTypeListComponent } from './features/tag-types/tag-type-list/tag-type-list.component';
import { TagTypeFormComponent } from './features/tag-types/tag-type-form/tag-type-form.component';
import { TagValueListComponent } from './features/tag-values/tag-value-list/tag-value-list.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'tag-types',
    pathMatch: 'full',
  },
  {
    path: 'tag-types',
    component: TagTypeListComponent,
  },
  {
    path: 'tag-types/new',
    component: TagTypeFormComponent,
  },
  {
    path: 'tag-types/:id/edit',
    component: TagTypeFormComponent,
  },
  {
    path: 'tag-values',
    component: TagValueListComponent,
  },
  {
    path: '**',
    redirectTo: 'tag-types',
  },
];
