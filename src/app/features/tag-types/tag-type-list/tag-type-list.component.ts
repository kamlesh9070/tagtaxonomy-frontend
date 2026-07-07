import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterLink } from '@angular/router';

import { TagTypeService } from '../../../services/tag-type.service';
import { TagType } from '../../../models/api.models';
import { ConfirmDialogComponent } from '../../../shared/dialogs/confirm-dialog/confirm-dialog.component';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

@Component({
  selector: 'app-tag-type-list',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatCardModule,
    MatTooltipModule,
    MatDialogModule,
    RouterLink,
  ],
  template: `
    <div class="container">
      <div class="header">
        <h2>Tag Types</h2>
        <button mat-raised-button color="primary" routerLink="/tag-types/new">
          <mat-icon>add</mat-icon>
          New Tag Type
        </button>
      </div>

      @if (tagTypeService.list$.isLoading()) {
        <div class="loading">
          <mat-spinner diameter="50"></mat-spinner>
        </div>
      } @else if (tagTypeService.list$.error(); as error) {
        <mat-card class="error-card">
          <mat-card-content>
            <p>Error loading tag types: {{ error.message }}</p>
            <button mat-raised-button (click)="tagTypeService.refresh()">
              Retry
            </button>
          </mat-card-content>
        </mat-card>
      } @else if (tagTypes().length === 0) {
        <mat-card class="empty-card">
          <mat-card-content>
            <p>No tag types found. Create one to get started.</p>
            <button mat-raised-button color="primary" routerLink="/tag-types/new">
              Create Tag Type
            </button>
          </mat-card-content>
        </mat-card>
      } @else {
        <table mat-table [dataSource]="tagTypes()" class="tag-types-table">
          <!-- Name Column -->
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Name</th>
            <td mat-cell *matCellDef="let element">{{ element.name }}</td>
          </ng-container>

          <!-- Description Column -->
          <ng-container matColumnDef="description">
            <th mat-header-cell *matHeaderCellDef>Description</th>
            <td mat-cell *matCellDef="let element">{{ element.description }}</td>
          </ng-container>

          <!-- Multi Value Column -->
          <ng-container matColumnDef="isMultiValue">
            <th mat-header-cell *matHeaderCellDef>Multi Value</th>
            <td mat-cell *matCellDef="let element">
              <mat-icon [class.enabled]="element.isMultiValue">
                {{ element.isMultiValue ? 'check_circle' : 'cancel' }}
              </mat-icon>
            </td>
          </ng-container>

          <!-- Required Column -->
          <ng-container matColumnDef="isRequired">
            <th mat-header-cell *matHeaderCellDef>Required</th>
            <td mat-cell *matCellDef="let element">
              <mat-icon [class.enabled]="element.isRequired">
                {{ element.isRequired ? 'check_circle' : 'cancel' }}
              </mat-icon>
            </td>
          </ng-container>

          <!-- Actions Column -->
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Actions</th>
            <td mat-cell *matCellDef="let element">
              <button
                mat-icon-button
                color="accent"
                [routerLink]="['/tag-types', element.id, 'edit']"
                matTooltip="Edit"
              >
                <mat-icon>edit</mat-icon>
              </button>
              <button
                mat-icon-button
                color="warn"
                (click)="deleteTagType(element)"
                matTooltip="Delete"
              >
                <mat-icon>delete</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
        </table>
      }
    </div>
  `,
  styles: [`
    .container {
      max-width: 1200px;
      margin: 0 auto;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .loading {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 300px;
    }

    .error-card, .empty-card {
      margin: 20px 0;
    }

    .tag-types-table {
      width: 100%;
      background: white;
      border-radius: 4px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    mat-icon.enabled {
      color: #4caf50;
    }

    h2 {
      margin: 0;
    }
  `],
})
export class TagTypeListComponent {
  displayedColumns: string[] = ['name', 'description', 'isMultiValue', 'isRequired', 'actions'];

  tagTypes = computed<TagType[]>(() => (this.tagTypeService.list$.value() as TagType[] | undefined) ?? []);

  constructor(
    public tagTypeService: TagTypeService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private router: Router,
  ) {}

  ngOnInit() {
    this.tagTypeService.list$.reload();
  }

  deleteTagType(tagType: TagType) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Tag Type',
        message: `Are you sure you want to delete "${tagType.name}"?`,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.tagTypeService.delete(tagType.id).subscribe({
          next: () => {
            this.snackBar.open('Tag type deleted successfully', 'Close', { duration: 3000 });
            this.tagTypeService.refresh();
          },
          error: (error) => {
            this.snackBar.open('Error deleting tag type: ' + error.message, 'Close', {
              duration: 3000,
            });
          },
        });
      }
    });
  }
}
