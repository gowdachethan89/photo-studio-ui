import { Component, HostListener, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule, Location } from '@angular/common';
import { AlbumService } from '../../../core/services/album.service';
import { Observable, map, switchMap, of, tap, Subject, startWith } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';
import { UploadModalComponent } from '../upload-modal.component/upload-modal.component';
import { ScrollingModule } from '@angular/cdk/scrolling';
 

type UploadStatus = 'uploading' | 'done' | 'error';

interface UploadItem {
  file: File;
  progress: number;
  status: UploadStatus;
}

@Component({
  selector: 'app-album-gallery',
  standalone: true,
  imports: [CommonModule, MatIconModule,UploadModalComponent, ScrollingModule],
  templateUrl: './album-gallery.component.html',
  styleUrls: ['./album-gallery.component.css']
})
export class AlbumGalleryComponent implements OnDestroy {

  // ===================== DATA =====================
  photos$!: Observable<any[]>;
  photosList: any[] = [];

  selectedIndex = -1;
  baseUrl = 'https://studio-backend-gq47.onrender.com';
  albumId!: number;

  // ===================== SLIDESHOW =====================
  slideshowInterval: any = null;
  isPlaying = false;
  slideDelay = 3000;
  isUploadModalOpen = false;

  // ===================== UPLOAD =====================
  isUploading = false;
  isDragging = false;

  uploadQueue: UploadItem[] = [];

  // ===================== REFRESH STREAM =====================
  private refreshTrigger = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private albumService: AlbumService,
    private router: Router,
    private location: Location
  ) {

    this.photos$ = this.route.paramMap.pipe(
      map(params => Number(params.get('id'))),

      switchMap(albumId => {
        this.albumId = albumId;

        if (!albumId || isNaN(albumId)) {
          this.router.navigate(['/admin']);
          return of([]);
        }

        return this.refreshTrigger.pipe(
          startWith(null),
          switchMap(() =>
            this.albumService.getById(albumId).pipe(
              map((res: any) => res?.photos ?? []),
              tap((photos: any[]) => this.photosList = photos)
            )
          )
        );
      })
    );
  }

  // ===================== NAV =====================
  goBack() {
    this.location.back();
  }

  photoUrl(photo: any) {
    return `${this.baseUrl}${photo?.url}`;
  }

  // ===================== PHOTO MODAL =====================
  openPhoto(i: number) {
    this.selectedIndex = i;
    this.resetZoom();
  }

  closePhoto() {
    this.stopSlideshow();
    this.selectedIndex = -1;
  }

  nextPhoto() {
    this.stopSlideshow();
    if (this.selectedIndex < this.photosList.length - 1) {
      this.selectedIndex++;
      this.resetZoom();
    }
  }

  prevPhoto() {
    this.stopSlideshow();
    if (this.selectedIndex > 0) {
      this.selectedIndex--;
      this.resetZoom();
    }
  }

  currentPhoto() {
    return this.photosList[this.selectedIndex];
  }

  // ===================== SLIDESHOW =====================
  startSlideshow() {
    if (this.isPlaying || !this.photosList.length) return;

    this.isPlaying = true;

    this.slideshowInterval = setInterval(() => {
      this.nextPhoto();
    }, this.slideDelay);
  }

  stopSlideshow() {
    this.isPlaying = false;

    if (this.slideshowInterval) {
      clearInterval(this.slideshowInterval);
      this.slideshowInterval = null;
    }
  }

  // ===================== KEYBOARD =====================
  @HostListener('document:keydown', ['$event'])
  handleKeyboard(event: KeyboardEvent) {
    if (this.selectedIndex === -1) return;

    switch (event.key) {
      case 'ArrowRight': this.nextPhoto(); break;
      case 'ArrowLeft': this.prevPhoto(); break;
      case 'Escape': this.closePhoto(); break;
      case ' ':
        event.preventDefault();
        this.isPlaying ? this.stopSlideshow() : this.startSlideshow();
        break;
    }
  }

  // ===================== CLEANUP =====================
  ngOnDestroy() {
    this.stopSlideshow();
  }

  // ===================== ZOOM =====================
  scale = 1;
  translateX = 0;
  translateY = 0;
  transformStyle = '';

  startX = 0;
  startY = 0;


  onWheel(e: WheelEvent) {
    e.preventDefault();

    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    this.scale = Math.min(Math.max(1, this.scale + delta), 5);

    this.updateTransform();
  }

  startDrag(e: MouseEvent) {
    this.isDragging = true;
    this.startX = e.clientX - this.translateX;
    this.startY = e.clientY - this.translateY;
  }

  onDrag(e: MouseEvent) {
    if (!this.isDragging) return;

    this.translateX = e.clientX - this.startX;
    this.translateY = e.clientY - this.startY;

    this.updateTransform();
  }

  stopDrag() {
    this.isDragging = false;
  }

  resetZoom() {
    this.scale = 1;
    this.translateX = 0;
    this.translateY = 0;
    this.updateTransform();
  }

  updateTransform() {
    this.transformStyle =
      `scale(${this.scale}) translate(${this.translateX}px, ${this.translateY}px)`;
  }

  // ===================== DOWNLOAD =====================
  downloadPhoto(photo: any) {
    this.albumService.downloadPhoto(photo.id).subscribe(blob => {

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');

      a.href = url;
      a.download = photo.fileName || 'photo.jpg';

      document.body.appendChild(a);
      a.click();

      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    });
  }

  // ===================== UPLOAD (OPTIMIZED BULK) =====================
  onFilesSelected(event: any) {
    const files: File[] = Array.from(event.target.files || []);
    if (!files.length) return;

    this.startUpload(files);
  }

  onDragOver(e: DragEvent) {
    e.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(e: DragEvent) {
    e.preventDefault();
    this.isDragging = false;
  }

  onDrop(e: DragEvent) {
    e.preventDefault();
    this.isDragging = false;

    const files: File[] = Array.from(e.dataTransfer?.files || []);
    if (!files.length) return;

    this.startUpload(files);
  }

  // 🚀 MAIN UPLOAD FLOW
  startUpload(files: File[]) {

    const items: UploadItem[] = files.map(file => ({
      file,
      progress: 0,
      status: 'uploading'
    }));

    this.uploadQueue.push(...items);
    this.isUploading = true;

    // SINGLE BACKEND CALL (efficient)
    this.albumService.uploadPhotos(this.albumId, files).subscribe({
      next: () => {

        items.forEach(item => {
          item.progress = 100;
          item.status = 'done';
        });

        this.refreshPhotos();
      },

      error: () => {
        items.forEach(item => item.status = 'error');
      },

      complete: () => {
        this.cleanupQueue();
      }
    });
  }

  cleanupQueue() {
    setTimeout(() => {
      this.uploadQueue = this.uploadQueue.filter(x => x.status !== 'done');
      this.isUploading = this.uploadQueue.length > 0;
    }, 1200);
  }

  // ===================== REFRESH =====================
  refreshPhotos() {
    this.refreshTrigger.next();
  }


  openUploadModal() {
  this.isUploadModalOpen = true;
}

closeUploadModal() {
  this.isUploadModalOpen = false;
}

onUploaded() {
this.refreshPhotos();
// refresh gallery after upload
}


}