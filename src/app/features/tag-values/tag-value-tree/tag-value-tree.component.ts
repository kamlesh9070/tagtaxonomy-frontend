import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

import { TagValueTree } from '../../../models/api.models';
import { TagValueService } from '../../../services/tag-value.service';
import { ConfirmDialogComponent } from '../../../shared/dialogs/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-tag-value-tree',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatSnackBarModule,
    MatDialogModule,
  ],
  template: `
    <div class="tree-container">
      <ul class="tree-list">
        <ng-container *ngTemplateOutlet="nodeTemplate; context: { $implicit: nodes }"></ng-container>
      </ul>
    </div>

    <ng-template #nodeTemplate let-nodes>
      <li *ngFor="let node of nodes">
        <div class="node-row">
          <span class="node-label">{{ node.name }}</span>
          <span class="spacer"></span>
          <button mat-icon-button color="accent" (click)="editNode(node)" matTooltip="Edit">
            <mat-icon>edit</mat-icon>
          </button>
          <button mat-icon-button color="warn" (click)="deleteNode(node)" matTooltip="Delete">
            <mat-icon>delete</mat-icon>
          </button>
          <button mat-icon-button color="primary" (click)="addChild(node)" matTooltip="Add Child">
            <mat-icon>add_circle</mat-icon>
          </button>
        </div>
        <ul *ngIf="node.children?.length" class="tree-list child-list">
          <ng-container *ngTemplateOutlet="nodeTemplate; context: { $implicit: node.children }"></ng-container>
        </ul>
      </li>
    </ng-template>
  `,
  styles: [`
    .tree-container {
      background: white;
      border-radius: 4px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      padding: 10px;
    }

    .tree-list {
      list-style: none;
      padding-left: 16px;
      margin: 0;
    }

    .child-list {
      margin-top: 4px;
    }

    .node-row {
      display: flex;
      align-items: center;
      padding: 6px 0;
    }

    .node-label {
      font-weight: 500;
    }

    .spacer {
      flex: 1 1 auto;
    }
  `],
})
export class TagValueTreeComponent {
  @Input() nodes: TagValueTree[] = [];
  @Input() tagTypeId!: string;
  @Output() onRefresh = new EventEmitter<void>();

  constructor(
    private tagValueService: TagValueService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
  ) {}

  editNode(node: TagValueTree) {
    this.snackBar.open(`Edit feature for "${node.name}" coming soon`, 'Close', {
      duration: 3000,
    });
  }

  deleteNode(node: TagValueTree) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Tag Value',
        message: `Are you sure you want to delete "${node.name}"?`,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.tagValueService.delete(node.id).subscribe({
          next: () => {
            this.snackBar.open('Tag value deleted successfully', 'Close', {
              duration: 3000,
            });
            this.onRefresh.emit();
          },
          error: (error) => {
            this.snackBar.open('Error deleting tag value: ' + error.message, 'Close', {
              duration: 3000,
            });
          },
        });
      }
    });
  }

  addChild(node: TagValueTree) {
    this.snackBar.open(`Add child feature for "${node.name}" coming soon`, 'Close', {
      duration: 3000,
    });
  }
}
