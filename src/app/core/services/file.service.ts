import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class FileService {

  private base = `${environment.apiUrl}/files`;

  constructor(private http: HttpClient) {}

  upload(file: File, albumId: number) {
    const form = new FormData();
    form.append('file', file);
    form.append('albumId', albumId.toString());

    return this.http.post(`${this.base}/upload`, form);
  }

  getFiles(albumId: number) {
    return this.http.get(`${this.base}/${albumId}`);
  }
}