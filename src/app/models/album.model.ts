export interface PhotoDTO {
  id: number;
  fileName: string;
  url: string;
}

export interface AlbumDto {
  id: number;
  name: string;
  eventDate: string;
  photos: PhotoDTO[];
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