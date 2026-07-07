import { Injectable, resource } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { CreateTagValueRequest, TagValue, UpdateTagValueRequest, TagValueTree } from '../models/api.models';

@Injectable({
  providedIn: 'root',
})
export class TagValueService {
  constructor(private http: HttpClient) {}

  getTree(tagTypeId: string) {
    return this.http.get<TagValueTree[]>(`/tag-values/tree/${tagTypeId}`);
  }

  create(request: CreateTagValueRequest) {
    return this.http.post<TagValue>('/tag-values', request);
  }

  update(id: string, request: UpdateTagValueRequest) {
    return this.http.put<TagValue>(`/tag-values/${id}`, request);
  }

  delete(id: string) {
    return this.http.delete(`/tag-values/${id}`);
  }
}
