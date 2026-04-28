import {
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

import { AlbumService } from '../../../core/services/album.service';

type UploadStatus = 'uploading' | 'done' | 'error';

interface UploadItem {
  file: File;
  preview: string;
  progress: number;
  status: UploadStatus;
}

@Component({
  selector: 'app-upload-modal',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './upload-modal.component.html',
  styleUrls: ['./upload-modal.component.css']
})
export class UploadModalComponent {

  @Input() albumId!: number;

  @Output() closed = new EventEmitter<void>();
  @Output() uploaded = new EventEmitter<void>();

  queue: UploadItem[] = [];
  isUploading = false;

  constructor(private albumService: AlbumService) {}

  // ================= CLOSE =================
  close() {
    if (this.isUploading) return;
    this.cleanupPreviews();
    this.closed.emit();
  }

  // ================= FILE SELECT =================
  onFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;

    const files: File[] = input.files
      ? Array.from(input.files)
      : [];

    if (!files.length) return;

    this.handleFiles(files);

    input.value = ''; // allow reselect
  }

  // ================= DRAG DROP =================
  onDragOver(event: DragEvent) {
    event.preventDefault();
  }

  onDrop(event: DragEvent) {
    event.preventDefault();

    const files: File[] = event.dataTransfer?.files
      ? Array.from(event.dataTransfer.files)
      : [];

    if (!files.length) return;

    this.handleFiles(files);
  }

  // ================= HANDLE FILES =================
  handleFiles(files: File[]) {

    const items: UploadItem[] = files.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      progress: 0,
      status: 'uploading'
    }));

    this.queue.push(...items);

    this.uploadBulk(items);
  }

  // ================= BULK UPLOAD =================
  uploadBulk(items: UploadItem[]) {

  this.isUploading = true;

  const files: File[] = items.map(i => i.file);

  this.albumService.uploadPhotos(this.albumId, files)
    .subscribe({
      next: (res) => {
        console.log('UPLOAD SUCCESS:', res);

        items.forEach(i => {
          i.progress = 100;
          i.status = 'done';
        });
      },

      error: (err) => {
        console.error('UPLOAD ERROR:', err);

        // ✅ 🔥 HANDLE FALSE ERRORS (very common case)
        if (err.status === 200 || err.status === 201) {
          items.forEach(i => {
            i.progress = 100;
            i.status = 'done';
          });
          return;
        }

        items.forEach(i => {
          i.status = 'error';
        });
      },

      complete: () => {
        console.log('UPLOAD COMPLETE');

        this.isUploading = false;
        this.finishUpload();
      }
    });
}

  // ================= FINISH =================
 finishUpload() {
  const hasError = this.queue.some(q => q.status === 'error');

  // ❌ if any failed → don't auto close
  if (hasError) return;

  const allDone = this.queue.every(q => q.status === 'done');

  if (allDone) {
    setTimeout(() => {
      this.uploaded.emit();
      this.cleanupPreviews();
      this.closed.emit();
    }, 700);
  }
}

  // ================= CLEAN MEMORY =================
  cleanupPreviews() {
    this.queue.forEach(item => URL.revokeObjectURL(item.preview));
    this.queue = [];
  }
}