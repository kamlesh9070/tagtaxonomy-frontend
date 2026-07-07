import { Injectable, resource } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { CreateTagTypeRequest, TagType, UpdateTagTypeRequest } from '../models/api.models';

@Injectable({
  providedIn: 'root',
})
export class TagTypeService {
  constructor(private http: HttpClient) {}

  list$ = resource<TagType[], unknown>({
    loader: async () => firstValueFrom(this.http.get<TagType[]>('/tag-types')),
  });

  get(id: string) {
    return resource<TagType, unknown>({
      loader: async () => firstValueFrom(this.http.get<TagType>(`/tag-types/${id}`)),
    });
  }

  create(request: CreateTagTypeRequest) {
    return this.http.post<TagType>('/tag-types', request);
  }

  update(id: string, request: UpdateTagTypeRequest) {
    return this.http.put<TagType>(`/tag-types/${id}`, request);
  }

  delete(id: string) {
    return this.http.delete(`/tag-types/${id}`);
  }

  refresh() {
    this.list$.reload();
  }
}
