import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

export interface UserDto {
  id: number;
  username: string;
  role: 'CUSTOMER' | 'ADMIN';
  createdAt: string | null;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

@Injectable({ providedIn: 'root' })
export class UserService {

  private base = `${environment.apiUrl}/admin/users`;

  constructor(private http: HttpClient) {}

  // ✅ Get paginated users
  getUsers(page = 0, size = 10, search = ''): Observable<PageResponse<UserDto>> {
    let params = new HttpParams()
      .set('page', page)
      .set('size', size);

    if (search?.trim()) {
      params = params.set('search', search.trim());
    }

    return this.http.get<PageResponse<UserDto>>(this.base, { params });
  }

  // ✅ Get user by ID
  getUserById(id: number): Observable<UserDto> {
    return this.http.get<UserDto>(`${this.base}/${id}`);
  }

  // ❌ Removed createUser from here (wrong responsibility)

  // ✅ Update user
  updateUser(id: number, data: Partial<UserDto>): Observable<UserDto> {
    return this.http.put<UserDto>(`${this.base}/${id}`, data);
  }

  // ✅ Delete user
  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}