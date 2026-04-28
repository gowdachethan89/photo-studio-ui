import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FileService } from '../../core/services/file.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-gallery',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './gallery.component.html',
  styleUrls: ['./gallery.component.css']
})
export class GalleryComponent implements OnInit {
  files: any[] = [];
  albumId = 1;

  constructor(private service: FileService) {}

  ngOnInit() {
    this.service.getFiles(this.albumId)
      .subscribe((res: any) => this.files = res);
  }

  getImageUrl(id: number) {
    return `${environment.apiUrl}/files/download/${id}`;
  }
}