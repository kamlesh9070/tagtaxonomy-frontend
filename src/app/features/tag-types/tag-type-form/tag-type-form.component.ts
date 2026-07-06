import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { TagTypeService } from '../../../services/tag-type.service';
import { CreateTagTypeRequest, UpdateTagTypeRequest } from '../../../models/api.models';

@Component({
  selector: 'app-tag-type-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCheckboxModule,
    MatSnackBarModule,
    MatCardModule,
    MatProgressSpinnerModule,
    RouterLink,
  ],
  template: `
    <div class="container">
      <h2>{{ isEdit ? 'Edit Tag Type' : 'Create Tag Type' }}</h2>

      <mat-card class="form-card">
        <mat-card-content>
          @if (loading()) {
            <div class="loading">
              <mat-spinner diameter="50"></mat-spinner>
            </div>
          } @else {
            <form [formGroup]="form" (ngSubmit)="onSubmit()">
              <mat-form-field class="full-width">
                <mat-label>Name</mat-label>
                <input matInput formControlName="name" required />
                @if (form.get('name')?.hasError('required')) {
                  <mat-error>Name is required</mat-error>
                }
                @if (form.get('name')?.hasError('maxlength')) {
                  <mat-error>Name cannot exceed 100 characters</mat-error>
                }
              </mat-form-field>

              <mat-form-field class="full-width">
                <mat-label>Description</mat-label>
                <textarea matInput formControlName="description" rows="3"></textarea>
                @if (form.get('description')?.hasError('maxlength')) {
                  <mat-error>Description cannot exceed 500 characters</mat-error>
                }
              </mat-form-field>

              <div class="checkbox-group">
                <mat-checkbox formControlName="isMultiValue">
                  Allow Multiple Values
                </mat-checkbox>
                <mat-checkbox formControlName="isRequired">
                  Required
                </mat-checkbox>
              </div>

              <div class="actions">
                <button mat-raised-button type="submit" color="primary" [disabled]="!form.valid || submitting()">
                  @if (submitting()) {
                    <mat-spinner diameter="20"></mat-spinner>
                    Saving...
                  } @else {
                    {{ isEdit ? 'Update' : 'Create' }}
                  }
                </button>
                <button mat-button type="button" routerLink="/tag-types">
                  Cancel
                </button>
              </div>
            </form>
          }
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .container {
      max-width: 600px;
      margin: 0 auto;
    }

    .form-card {
      margin-top: 20px;
    }

    .full-width {
      width: 100%;
      margin-bottom: 15px;
    }

    .checkbox-group {
      display: flex;
      gap: 20px;
      margin: 20px 0;
    }

    .actions {
      display: flex;
      gap: 10px;
      justify-content: flex-end;
      margin-top: 20px;
    }

    .loading {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 300px;
    }

    h2 {
      margin-bottom: 20px;
    }
  `],
})
export class TagTypeFormComponent implements OnInit {
  form!: FormGroup;
  isEdit = false;
  submitting = signal(false);
  loading = signal(false);
  tagTypeId?: string;

  constructor(
    private formBuilder: FormBuilder,
    private tagTypeService: TagTypeService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar,
  ) {}

  ngOnInit() {
    this.buildForm();
    this.checkEditMode();
  }

  private buildForm() {
    this.form = this.formBuilder.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      description: ['', [Validators.maxLength(500)]],
      isMultiValue: [false],
      isRequired: [false],
    });
  }

  private checkEditMode() {
    this.tagTypeId = this.route.snapshot.paramMap.get('id') ?? undefined;
    if (this.tagTypeId) {
      this.isEdit = true;
      this.loadTagType();
    }
  }

  private loadTagType() {
    if (!this.tagTypeId) return;

    this.loading.set(true);
    // TODO: Add get method to TagTypeService when needed
    this.loading.set(false);
  }

  onSubmit() {
    if (!this.form.valid) return;

    this.submitting.set(true);
    const request = this.form.value;

    const operation$ = this.isEdit
      ? this.tagTypeService.update(this.tagTypeId!, request as UpdateTagTypeRequest)
      : this.tagTypeService.create(request as CreateTagTypeRequest);

    operation$.subscribe({
      next: () => {
        this.submitting.set(false);
        this.snackBar.open(
          `Tag type ${this.isEdit ? 'updated' : 'created'} successfully`,
          'Close',
          { duration: 3000 }
        );
        this.router.navigate(['/tag-types']);
      },
      error: (error) => {
        this.submitting.set(false);
        this.snackBar.open(`Error: ${error.message}`, 'Close', { duration: 3000 });
      },
    });
  }
}

import { signal } from '@angular/core';
