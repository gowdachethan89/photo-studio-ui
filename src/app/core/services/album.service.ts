import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { AlbumDto, PageResponse } from '../../models/album.model';

@Injectable({ providedIn: 'root' })
export class AlbumService {

  private base = `${environment.apiUrl}/admin/albums`;

  constructor(private http: HttpClient) {}

  /**
   * ✅ Get all albums (with pagination)
   */
  getAll(page: number = 0, size: number = 10): Observable<PageResponse<AlbumDto>> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size);

    return this.http.get<PageResponse<AlbumDto>>(this.base, { params });
  }

  /**
   * ✅ Get albums by user (PATH API)
   * GET /admin/albums/user/{userId}
   */
  getByUser(
    userId: number,
    page: number = 0,
    size: number = 10
  ): Observable<PageResponse<AlbumDto>> {

    const params = new HttpParams()
      .set('page', page)
      .set('size', size);

    return this.http.get<PageResponse<AlbumDto>>(
      `${this.base}/user/${userId}`,
      { params }
    );
  }

  /**
   * ✅ Create album
   */
  create(data: Partial<AlbumDto>): Observable<AlbumDto> {
    return this.http.post<AlbumDto>(this.base, data);
  }

  /**
   * ✅ Get album by ID (optional but useful)
   */
  getById(id: number): Observable<AlbumDto> {
    return this.http.get<AlbumDto>(`${this.base}/${id}`);
  }

  /**
   * ✅ Update album
   */
  update(id: number, data: Partial<AlbumDto>): Observable<AlbumDto> {
    return this.http.put<AlbumDto>(`${this.base}/${id}`, data);
  }

  /**
   * ✅ Delete album
   */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  getByAlbumId(id: number) {
  return this.http.get(`${this.base}/${id}`);
}

downloadPhoto(photoId: number): Observable<Blob> {
  return this.http.get(
    `https://studio-backend-gq47.onrender.com/files/photos/${photoId}/download`,
    { responseType: 'blob' }
  );
}

uploadPhotos(albumId: number, files: File[]) {
  const formData = new FormData();

  files.forEach(file => {
    formData.append('files', file); // must match @RequestParam("files")
  });

  return this.http.post(
    `https://studio-backend-gq47.onrender.com/files/upload/${albumId}`,
    formData
  );
}
}