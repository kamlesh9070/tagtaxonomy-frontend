import { Component, Input, Output, EventEmitter, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTreeModule, MatTreeFlatDataSource, MatTreeFlattener } from '@angular/material/tree';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

import { TagValueTree } from '../../../models/api.models';
import { TagValueService } from '../../../services/tag-value.service';
import { ConfirmDialogComponent } from '../../dialogs/confirm-dialog/confirm-dialog.component';

interface TreeNode {
  name: string;
  id: string;
  children: TreeNode[];
  isExpandable: boolean;
  depth: number;
}

@Component({
  selector: 'app-tag-value-tree',
  standalone: true,
  imports: [
    CommonModule,
    MatTreeModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatSnackBarModule,
    MatDialogModule,
  ],
  template: `
    <div class="tree-container">
      <mat-tree [dataSource]="dataSource" [treeControl]="treeControl">
        <mat-tree-node *matTreeNodeDef="let node" matTreeNodeToggle matTreeNodePadding>
          <button
            mat-icon-button
            matTreeNodeToggle
            [attr.aria-label]="'toggle ' + node.name"
            class="toggle-button"
          >
            <mat-icon class="toggle-icon">
              @if (node.isExpandable) {
                {{ treeControl.isExpanded(node) ? 'expand_more' : 'chevron_right' }}
              }
            </mat-icon>
          </button>

          <span class="node-label">{{ node.name }}</span>

          <span class="spacer"></span>

          <button
            mat-icon-button
            color="accent"
            (click)="editNode(node)"
            matTooltip="Edit"
            class="action-button"
          >
            <mat-icon>edit</mat-icon>
          </button>

          <button
            mat-icon-button
            color="warn"
            (click)="deleteNode(node)"
            matTooltip="Delete"
            class="action-button"
          >
            <mat-icon>delete</mat-icon>
          </button>

          @if (node.depth < 5) {
            <button
              mat-icon-button
              color="primary"
              (click)="addChild(node)"
              matTooltip="Add Child"
              class="action-button"
            >
              <mat-icon>add_circle</mat-icon>
            </button>
          }
        </mat-tree-node>

        <mat-nested-tree-node *matTreeNodeDef="let node; when: hasChild">
          <div class="node-wrapper">
            <button
              mat-icon-button
              matTreeNodeToggle
              [attr.aria-label]="'toggle ' + node.name"
              class="toggle-button"
            >
              <mat-icon class="toggle-icon">
                {{ treeControl.isExpanded(node) ? 'expand_more' : 'chevron_right' }}
              </mat-icon>
            </button>

            <span class="node-label">{{ node.name }}</span>

            <span class="spacer"></span>

            <button
              mat-icon-button
              color="accent"
              (click)="editNode(node)"
              matTooltip="Edit"
              class="action-button"
            >
              <mat-icon>edit</mat-icon>
            </button>

            <button
              mat-icon-button
              color="warn"
              (click)="deleteNode(node)"
              matTooltip="Delete"
              class="action-button"
            >
              <mat-icon>delete</mat-icon>
            </button>

            @if (node.depth < 5) {
              <button
                mat-icon-button
                color="primary"
                (click)="addChild(node)"
                matTooltip="Add Child"
                class="action-button"
              >
                <mat-icon>add_circle</mat-icon>
              </button>
            }
          </div>

          <div [attr.aria-expanded]="treeControl.isExpanded(node)">
            <ng-container matTreeNodeOutlet></ng-container>
          </div>
        </mat-nested-tree-node>
      </mat-tree>
    </div>
  `,
  styles: [`
    .tree-container {
      background: white;
      border-radius: 4px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      padding: 10px;
    }

    .node-wrapper {
      display: flex;
      align-items: center;
      padding: 8px 0;
    }

    .node-label {
      flex: 0 1 auto;
      padding: 0 8px;
      min-width: 200px;
    }

    .spacer {
      flex: 1 1 auto;
    }

    .toggle-button {
      width: 36px;
      height: 36px;
      line-height: 36px;
    }

    .toggle-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .action-button {
      margin-left: 4px;
    }

    mat-tree-node {
      display: flex;
      align-items: center;
      padding: 8px 0;
    }

    [aria-expanded="true"] {
      display: block;
    }

    [aria-expanded="false"] {
      display: none;
    }
  `],
})
export class TagValueTreeComponent {
  @Input() nodes: TagValueTree[] = [];
  @Input() tagTypeId!: string;
  @Output() onRefresh = new EventEmitter<void>();

  private transformer = (node: TreeNode, level: number) => ({
    ...node,
    level,
  });

  treeControl = new MatTreeFlatDataSource(
    {
      trackBy: (node: any) => node.id,
      expandedParentSelector: (node: any, descendants: any[]) =>
        node.children.length > 0 && descendants.length > 0,
      nestedChildSelector: (node: any) => node.children,
    },
    new MatTreeFlattener(this.transformer, (node: any) => node.level, (node: any) => node.children?.length > 0, (node: any) => node.children)
  );

  dataSource: any;

  hasChild = (_: number, node: any) => node.children && node.children.length > 0;

  constructor(
    private tagValueService: TagValueService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
  ) {}

  ngOnInit() {
    this.updateTree();
  }

  ngOnChanges() {
    this.updateTree();
  }

  private updateTree() {
    const treeData = this.convertToTreeNodes(this.nodes);
    this.dataSource = new MatTreeFlatDataSource(
      {
        trackBy: (node: any) => node.id,
        expandedParentSelector: (node: any, descendants: any[]) =>
          node.children.length > 0 && descendants.length > 0,
        nestedChildSelector: (node: any) => node.children,
      },
      new MatTreeFlattener(this.transformer, (node: any) => node.level, (node: any) => node.children?.length > 0, (node: any) => node.children)
    );
    this.dataSource.data = treeData;
  }

  private convertToTreeNodes(nodes: TagValueTree[], depth = 0): TreeNode[] {
    return nodes.map((node) => ({
      id: node.id,
      name: node.name,
      children: this.convertToTreeNodes(node.children || [], depth + 1),
      isExpandable: (node.children || []).length > 0,
      depth,
    }));
  }

  editNode(node: any) {
    this.snackBar.open(`Edit feature for "${node.name}" coming soon`, 'Close', {
      duration: 3000,
    });
  }

  deleteNode(node: any) {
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

  addChild(node: any) {
    this.snackBar.open(`Add child feature for "${node.name}" coming soon`, 'Close', {
      duration: 3000,
    });
  }
}

import { MatTreeFlatDataSource, MatTreeFlattener } from '@angular/material/tree';
import { Component, OnInit, OnChanges } from '@angular/core';
