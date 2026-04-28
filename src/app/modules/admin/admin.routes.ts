import { Routes } from '@angular/router';

import { DashboardComponent } from './dashboard.component';
import { AlbumListComponent } from './album-list.component';
import { UploadComponent } from './upload.component';
import { AlbumGalleryComponent } from './album-gallery/album-gallery.component';
import { CreateUserComponent } from './create-user/create-user.component';
import { UsersComponent } from './users/users.component';

// reuse existing dashboard for now
export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    component: DashboardComponent, // layout
    children: [
      { path: 'dashboard', component: AlbumListComponent }, // temp reuse
      { path: 'users', component: UsersComponent },     // temp reuse
     { path: 'create-user', component: CreateUserComponent }, // temp reuse
      { path: 'albums', component: AlbumListComponent },
      { path: 'albums/:id', component: AlbumGalleryComponent },
      { path: 'upload', component: UploadComponent },
      { path: 'users/:id/albums', component: AlbumListComponent },

      { path: '', redirectTo: 'albums', pathMatch: 'full' }
    ]
  }
];