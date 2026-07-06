export interface TagType {
  id: string;
  name: string;
  description?: string;
  isMultiValue: boolean;
  isRequired: boolean;
}

export interface CreateTagTypeRequest {
  name: string;
  description?: string;
  isMultiValue: boolean;
  isRequired: boolean;
}

export interface UpdateTagTypeRequest extends CreateTagTypeRequest {
  version: number;
}

export interface TagValue {
  id: string;
  name: string;
  description?: string;
  tagTypeId: string;
  parentId?: string;
}

export interface CreateTagValueRequest {
  name: string;
  description?: string;
  tagTypeId: string;
  parentId?: string;
}

export interface UpdateTagValueRequest extends CreateTagValueRequest {
  version: number;
}

export interface TagValueTree extends TagValue {
  children: TagValueTree[];
}
