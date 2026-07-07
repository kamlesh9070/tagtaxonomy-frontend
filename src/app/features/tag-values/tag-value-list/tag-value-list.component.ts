import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDialogModule } from '@angular/material/dialog';
import { MatTreeModule } from '@angular/material/tree';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';

import { TagTypeService } from '../../../services/tag-type.service';
import { TagValueService } from '../../../services/tag-value.service';
import { TagType, TagValueTree } from '../../../models/api.models';
import { ConfirmDialogComponent } from '../../../shared/dialogs/confirm-dialog/confirm-dialog.component';
import { TagValueTreeComponent } from '../tag-value-tree/tag-value-tree.component';

@Component({
  selector: 'app-tag-value-list',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatCardModule,
    MatTooltipModule,
    MatSelectModule,
    MatFormFieldModule,
    MatDialogModule,
    MatTreeModule,
    TagValueTreeComponent,
  ],
  template: `
    <div class="container">
      <div class="header">
        <h2>Tag Values</h2>
        <div class="controls">
          <mat-form-field>
            <mat-label>Select Tag Type</mat-label>
            <mat-select
              (selectionChange)="onTagTypeChange($event.value)"
              [value]="selectedTagTypeId()"
            >
              <mat-option>-- Select a Tag Type --</mat-option>
              @for (tagType of tagTypes(); track tagType.id) {
                <mat-option [value]="tagType.id">{{ tagType.name }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
          @if (selectedTagTypeId()) {
            <button mat-raised-button color="primary" (click)="openCreateDialog()">
              <mat-icon>add</mat-icon>
              New Tag Value
            </button>
          }
        </div>
      </div>

      @if (isLoadingTagTypes()) {
        <div class="loading">
          <mat-spinner diameter="50"></mat-spinner>
        </div>
      } @else if (selectedTagTypeId()) {
        @if (isLoadingTree()) {
          <div class="loading">
            <mat-spinner diameter="50"></mat-spinner>
          </div>
        } @else if (tagValueTree().length === 0) {
          <mat-card class="empty-card">
            <mat-card-content>
              <p>No tag values found for this tag type.</p>
              <button mat-raised-button color="primary" (click)="openCreateDialog()">
                Create Tag Value
              </button>
            </mat-card-content>
          </mat-card>
        } @else {
          <app-tag-value-tree
            [nodes]="tagValueTree()"
            [tagTypeId]="selectedTagTypeId() || ''"
            (onRefresh)="refreshTree()"
          ></app-tag-value-tree>
        }
      } @else {
        <mat-card class="info-card">
          <mat-card-content>
            <p>Select a tag type to view its values.</p>
          </mat-card-content>
        </mat-card>
      }
    </div>
  `,
  styles: [`
    .container {
      max-width: 1200px;
      margin: 0 auto;
    }

    .header {
      margin-bottom: 20px;
    }

    .controls {
      display: flex;
      gap: 10px;
      align-items: center;
      margin-top: 10px;
    }

    mat-form-field {
      min-width: 250px;
    }

    .loading {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 300px;
    }

    .empty-card, .info-card {
      margin: 20px 0;
    }

    h2 {
      margin: 0;
    }
  `],
})
export class TagValueListComponent implements OnInit {
  selectedTagTypeId = signal<string | null>(null);
  isLoadingTagTypes = signal(true);
  isLoadingTree = signal(false);

  tagTypes = computed<TagType[]>(() => (this.tagTypeService.list$.value() as TagType[] | undefined) ?? []);
  tagValueTree = computed<TagValueTree[]>(() => {
    // This will be set when the tree is loaded
    return this.currentTree();
  });

  private currentTree = signal<TagValueTree[]>([]);

  constructor(
    public tagTypeService: TagTypeService,
    private tagValueService: TagValueService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
  ) {}

  ngOnInit() {
    this.loadTagTypes();
  }

  private loadTagTypes() {
    this.isLoadingTagTypes.set(true);
    this.tagTypeService.list$.reload();
    this.isLoadingTagTypes.set(false);
  }

  onTagTypeChange(tagTypeId: string) {
    this.selectedTagTypeId.set(tagTypeId);
    this.loadTree();
  }

  private async loadTree() {
    if (!this.selectedTagTypeId()) return;

    this.isLoadingTree.set(true);
    try {
      const tree = await firstValueFrom(this.tagValueService.getTree(this.selectedTagTypeId()!));
      this.currentTree.set(tree ?? []);
    } catch (error) {
      console.error('Failed to load tree:', error);
      this.snackBar.open('Failed to load tag values', 'Close', { duration: 3000 });
      this.currentTree.set([]);
    } finally {
      this.isLoadingTree.set(false);
    }
  }

  refreshTree() {
    this.loadTree();
  }

  openCreateDialog() {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Create Tag Value',
        message: 'Create a new tag value feature coming soon',
      },
    });
  }
}
