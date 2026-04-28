import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FileService } from '../../core/services/file.service';

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './upload.component.html',
  styleUrls: ['./upload.component.css']
})
export class UploadComponent {
  selectedFile!: File;
  albumId = 1;

  constructor(private fileService: FileService) {}

  onFileChange(e: any) {
    this.selectedFile = e.target.files[0];
  }

  upload() {
    this.fileService.upload(this.selectedFile, this.albumId)
      .subscribe(() => alert('Upload successful'));
  }
}