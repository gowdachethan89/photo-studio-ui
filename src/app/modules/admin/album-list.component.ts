import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, BehaviorSubject, switchMap, map } from 'rxjs';
import { AlbumService } from '../../core/services/album.service';

interface Photo {
  id: number;
  fileName: string;
  url: string;
}

interface Album {
  id: number;
  name: string;
  eventDate: string;
  photos?: Photo[];
}

@Component({
  selector: 'app-album-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './album-list.component.html',
  styleUrls: ['./album-list.component.css']
})
export class AlbumListComponent implements OnInit {

  albums$!: Observable<Album[]>;

  albumName = '';
  userId!: number;

  isCreating = false;

  // ✅ BehaviorSubject ensures initial load works
  private refresh$ = new BehaviorSubject<void>(undefined);

  constructor(
    private albumService: AlbumService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {

    // 🔥 Get userId once
    this.route.paramMap.subscribe(params => {
      this.userId = Number(params.get('id'));

      // 🔥 ONE CLEAN STREAM (NO nesting issues)
      this.albums$ = this.refresh$.pipe(
        switchMap(() =>
          this.albumService.getByUser(this.userId).pipe(
            map((res: any) => {
              if (Array.isArray(res?.content)) return res.content;
              if (Array.isArray(res)) return res;
              return [];
            })
          )
        )
      );
    });
  }

  // =====================
  // OPEN ALBUM
  // =====================
  openAlbum(albumId: number) {
    this.router.navigate(['/admin/albums', albumId]);
  }

  // =====================
  // CREATE ALBUM
  // =====================
  createAlbum() {
    if (!this.albumName.trim()) return;

    this.isCreating = true;

    const newAlbum = {
      name: this.albumName,
      eventDate: new Date().toISOString().split('T')[0],
      customerId: this.userId
    };

    this.albumService.create(newAlbum).subscribe({
      next: () => {
        this.albumName = '';
        this.isCreating = false;

        // 🔥 refresh list
        this.refresh$.next();
      },
      error: (err) => {
        console.error(err);
        this.isCreating = false;
      }
    });
  }
}