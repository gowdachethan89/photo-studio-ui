import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subject, debounceTime } from 'rxjs';

import { UserService, UserDto } from '../../../core/services/user.service';
import { PageResponse } from '../../../models/album.model';

/* ✅ Angular Material modules */
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

/* ✅ THIS is required (NOT in imports array) */
import { MatTableDataSource } from '@angular/material/table';

export interface User {
  id: number;
  username: string;
  role: string;
  createdAt?: Date;
}

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatInputModule,
    MatFormFieldModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css']
})
export class UsersComponent implements OnInit {

  users: User[] = [];

  currentPage = 0;
  totalPages = 0;
  totalElements = 0;
  pageSize = 10;

  searchTerm = '';
  isLoading = false;

  private searchSubject = new Subject<string>();

  displayedColumns: string[] = ['user', 'role', 'createdAt', 'actions'];

  dataSource = new MatTableDataSource<User>([]);

  constructor(
    private router: Router,
    private userService: UserService
  ) {}

  ngOnInit() {
    this.loadUsers();

    this.searchSubject.pipe(
      debounceTime(300)
    ).subscribe(value => {
      this.searchTerm = value;
      this.loadUsers(0);
    });
  }

  // =========================
  // LOAD USERS
  // =========================
  loadUsers(page: number = 0) {
    this.isLoading = true;

    this.userService.getUsers(page, this.pageSize, this.searchTerm)
      .subscribe({
        next: (res: PageResponse<UserDto>) => {

          this.users = [...res.content.map(user => ({
            id: user.id,
            username: user.username,
            role: user.role,
            createdAt: user.createdAt ? new Date(user.createdAt) : undefined
          }))];

          // 🔥 IMPORTANT: update Material table
          this.dataSource.data = this.users;

          this.currentPage = res.number ?? page;
          this.totalPages = res.totalPages;
          this.totalElements = res.totalElements;

          this.isLoading = false;
        },

        error: (err) => {
          console.error(err);
          this.users = [];
          this.dataSource.data = [];
          this.isLoading = false;
        }
      });
  }

  // =========================
  // SEARCH
  // =========================
  onSearch(value: string) {
    this.searchSubject.next(value);
  }

  // =========================
  // PAGINATION
  // =========================
  nextPage() {
    if (this.currentPage < this.totalPages - 1) {
      this.loadUsers(this.currentPage + 1);
    }
  }

  previousPage() {
    if (this.currentPage > 0) {
      this.loadUsers(this.currentPage - 1);
    }
  }

  // =========================
  // ACTIONS
  // =========================
  viewAlbums(user: User) {
    this.router.navigate(['/admin/users', user.id, 'albums']);
  }

  deleteUser(id: number) {
    console.log('Delete user:', id);
  }
}