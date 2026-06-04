import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { SelectionModel } from '@angular/cdk/collections';
import { ApiService } from '../../shared/services/api.service';
import { Customer } from '../../shared/models';

@Component({
  selector: 'app-customer-list',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatPaginatorModule, MatSortModule,
    MatButtonModule, MatIconModule, MatMenuModule, MatCheckboxModule,
  ],
  template: `
    <div class="page-header">
      <div class="page-title-row">
        <h1 class="page-title">Customer Management</h1>
        <button mat-flat-button color="accent">
          <mat-icon>add</mat-icon> Add Customer
        </button>
      </div>
    </div>

    <div class="card table-card">
      <div class="table-toolbar">
        <mat-checkbox (change)="masterToggle()" [checked]="isAllSelected()"
                      [indeterminate]="selection.hasValue() && !isAllSelected()">
        </mat-checkbox>
        <span class="record-count">{{ dataSource.filteredData.length }} Customers</span>
        <div class="toolbar-spacer"></div>
        <button mat-stroked-button class="toolbar-btn">
          <mat-icon>file_download</mat-icon> Export
        </button>
        <button mat-stroked-button class="toolbar-btn">
          <mat-icon>filter_list</mat-icon> Filters
        </button>
      </div>

      <table mat-table [dataSource]="dataSource" matSort class="data-table">
        <ng-container matColumnDef="select">
          <th mat-header-cell *matHeaderCellDef></th>
          <td mat-cell *matCellDef="let row">
            <mat-checkbox (click)="$event.stopPropagation()"
                          (change)="selection.toggle(row)"
                          [checked]="selection.isSelected(row)">
            </mat-checkbox>
          </td>
        </ng-container>

        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Name</th>
          <td mat-cell *matCellDef="let row">
            <div class="customer-cell">
              <div class="customer-avatar">{{ getInitials(row.name) }}</div>
              <span class="link">{{ row.name }}</span>
            </div>
          </td>
        </ng-container>

        <ng-container matColumnDef="email">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Email</th>
          <td mat-cell *matCellDef="let row">{{ row.email }}</td>
        </ng-container>

        <ng-container matColumnDef="phone">
          <th mat-header-cell *matHeaderCellDef>Phone</th>
          <td mat-cell *matCellDef="let row">{{ row.phone }}</td>
        </ng-container>

        <ng-container matColumnDef="city">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>City</th>
          <td mat-cell *matCellDef="let row">{{ row.city }}, {{ row.state }}</td>
        </ng-container>

        <ng-container matColumnDef="createdAt">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Created</th>
          <td mat-cell *matCellDef="let row">{{ row.createdAt | date:'MM/dd/yyyy' }}</td>
        </ng-container>

        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Actions</th>
          <td mat-cell *matCellDef="let row">
            <button mat-icon-button [matMenuTriggerFor]="actionMenu">
              <mat-icon>more_vert</mat-icon>
            </button>
            <mat-menu #actionMenu="matMenu">
              <button mat-menu-item><mat-icon>visibility</mat-icon> View Profile</button>
              <button mat-menu-item><mat-icon>edit</mat-icon> Edit Customer</button>
              <button mat-menu-item><mat-icon>delete</mat-icon> Delete</button>
            </mat-menu>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
      </table>

      <mat-paginator [pageSizeOptions]="[10, 25, 50]" [pageSize]="10"
                     showFirstLastButtons></mat-paginator>
    </div>
  `,
  styles: [`
    .page-header { margin-bottom: 20px; }
    .page-title-row {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 16px;
    }
    .page-title { font-size: 24px; font-weight: 600; margin: 0; }

    .table-card { padding: 0; overflow: hidden; }
    .table-toolbar {
      display: flex; align-items: center; gap: 12px;
      padding: 12px 16px; border-bottom: 1px solid var(--color-border-light);
    }
    .record-count { font-size: 13px; color: var(--color-text-secondary); }
    .toolbar-spacer { flex: 1; }
    .toolbar-btn { font-size: 13px !important; }
    .data-table { width: 100%; }

    .customer-cell {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .customer-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: #e3f2fd;
      color: var(--color-accent);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 600;
      flex-shrink: 0;
    }
    .link { color: var(--color-accent); font-weight: 500; }
  `]
})
export class CustomerListComponent implements OnInit {
  displayedColumns = ['select', 'name', 'email', 'phone', 'city', 'createdAt', 'actions'];
  dataSource = new MatTableDataSource<Customer>([]);
  selection = new SelectionModel<Customer>(true, []);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getCustomers().subscribe(customers => {
      this.dataSource.data = customers;
    });
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  isAllSelected(): boolean {
    return this.selection.selected.length === this.dataSource.filteredData.length;
  }

  masterToggle(): void {
    this.isAllSelected()
      ? this.selection.clear()
      : this.dataSource.filteredData.forEach(row => this.selection.select(row));
  }
}
