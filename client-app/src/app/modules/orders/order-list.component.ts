import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatChipsModule } from '@angular/material/chips';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTooltipModule } from '@angular/material/tooltip';
import { SelectionModel } from '@angular/cdk/collections';
import { ApiService } from '../../shared/services/api.service';
import { Order } from '../../shared/models';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [
    CommonModule, RouterLink, MatTableModule, MatPaginatorModule, MatSortModule,
    MatButtonModule, MatIconModule, MatMenuModule, MatChipsModule,
    MatCheckboxModule, MatTooltipModule,
  ],
  template: `
    <div class="page-header">
      <div class="page-title-row">
        <h1 class="page-title">Order Management</h1>
        <div class="page-actions">
          <button mat-flat-button color="accent" routerLink="/orders/create">
            <mat-icon>add</mat-icon> Create New Order
          </button>
        </div>
      </div>

      <!-- Status Filter Chips -->
      <div class="filter-chips">
        <button *ngFor="let f of statusFilters"
                class="filter-chip" [class.active]="activeFilter === f.value"
                (click)="filterByStatus(f.value)">
          {{ f.label }} <span class="chip-count">{{ f.count }}</span>
        </button>
      </div>
    </div>

    <div class="card table-card">
      <div class="table-toolbar">
        <mat-checkbox (change)="masterToggle()" [checked]="isAllSelected()"
                      [indeterminate]="selection.hasValue() && !isAllSelected()">
        </mat-checkbox>
        <span class="record-count">{{ dataSource.filteredData.length }} Records found</span>
        <div class="toolbar-spacer"></div>
        <button mat-stroked-button class="toolbar-btn">
          <mat-icon>file_download</mat-icon> Export
        </button>
        <button mat-stroked-button class="toolbar-btn">
          <mat-icon>filter_list</mat-icon> Filters
        </button>
      </div>

      <table mat-table [dataSource]="dataSource" matSort class="data-table">
        <!-- Checkbox Column -->
        <ng-container matColumnDef="select">
          <th mat-header-cell *matHeaderCellDef></th>
          <td mat-cell *matCellDef="let row">
            <mat-checkbox (click)="$event.stopPropagation()"
                          (change)="selection.toggle(row)"
                          [checked]="selection.isSelected(row)">
            </mat-checkbox>
          </td>
        </ng-container>

        <ng-container matColumnDef="id">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Order ID</th>
          <td mat-cell *matCellDef="let row">
            <a [routerLink]="['/orders', row.id]" class="link">#{{ row.id }}</a>
          </td>
        </ng-container>

        <ng-container matColumnDef="customer">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Customer</th>
          <td mat-cell *matCellDef="let row">{{ row.customer?.name || 'N/A' }}</td>
        </ng-container>

        <ng-container matColumnDef="orderDate">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Date</th>
          <td mat-cell *matCellDef="let row">{{ row.orderDate | date:'MM/dd/yyyy' }}</td>
        </ng-container>

        <ng-container matColumnDef="status">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Status</th>
          <td mat-cell *matCellDef="let row">
            <span class="status-badge" [ngClass]="row.status?.toLowerCase()">{{ row.status }}</span>
          </td>
        </ng-container>

        <ng-container matColumnDef="totalAmount">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Total</th>
          <td mat-cell *matCellDef="let row">{{ row.totalAmount | currency }}</td>
        </ng-container>

        <ng-container matColumnDef="shippingAddress">
          <th mat-header-cell *matHeaderCellDef>Shipping Address</th>
          <td mat-cell *matCellDef="let row">{{ row.shippingAddress }}</td>
        </ng-container>

        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Actions</th>
          <td mat-cell *matCellDef="let row">
            <button mat-icon-button [matMenuTriggerFor]="actionMenu" (click)="$event.stopPropagation()">
              <mat-icon>more_vert</mat-icon>
            </button>
            <mat-menu #actionMenu="matMenu">
              <button mat-menu-item [routerLink]="['/orders', row.id]">
                <mat-icon>visibility</mat-icon> View Order
              </button>
              <button mat-menu-item (click)="updateStatus(row.id, 'Processing')">
                <mat-icon>edit</mat-icon> Process Order
              </button>
              <button mat-menu-item (click)="updateStatus(row.id, 'Shipped')">
                <mat-icon>local_shipping</mat-icon> Mark Shipped
              </button>
              <button mat-menu-item (click)="updateStatus(row.id, 'Cancelled')" class="warn-item">
                <mat-icon>cancel</mat-icon> Cancel Order
              </button>
            </mat-menu>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;" [routerLink]="['/orders', row.id]"
            class="clickable-row"></tr>
      </table>

      <mat-paginator [pageSizeOptions]="[10, 25, 50]" [pageSize]="10"
                     showFirstLastButtons></mat-paginator>
    </div>
  `,
  styles: [`
    .page-header { margin-bottom: 20px; }
    .page-title-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
    }
    .page-title {
      font-size: 24px;
      font-weight: 600;
      margin: 0;
      color: var(--color-text-primary);
    }

    .filter-chips {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
    .filter-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 14px;
      border-radius: 20px;
      border: 1px solid var(--color-border);
      background: var(--color-surface);
      font-size: 13px;
      font-weight: 500;
      color: var(--color-text-secondary);
      cursor: pointer;
      transition: all .15s;
    }
    .filter-chip:hover { border-color: var(--color-accent); color: var(--color-accent); }
    .filter-chip.active {
      background: var(--color-accent);
      color: #fff;
      border-color: var(--color-accent);
    }
    .filter-chip.active .chip-count { opacity: .85; }
    .chip-count { font-weight: 600; }

    .table-card {
      padding: 0;
      overflow: hidden;
    }
    .table-toolbar {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      border-bottom: 1px solid var(--color-border-light);
    }
    .record-count { font-size: 13px; color: var(--color-text-secondary); }
    .toolbar-spacer { flex: 1; }
    .toolbar-btn {
      font-size: 13px !important;
    }

    .data-table { width: 100%; }
    .clickable-row { cursor: pointer; }

    .link {
      color: var(--color-accent);
      text-decoration: none;
      font-weight: 500;
    }
    .link:hover { text-decoration: underline; }
    .warn-item { color: #c62828; }
  `]
})
export class OrderListComponent implements OnInit {
  displayedColumns = ['select', 'id', 'customer', 'orderDate', 'status', 'totalAmount', 'shippingAddress', 'actions'];
  dataSource = new MatTableDataSource<Order>([]);
  selection = new SelectionModel<Order>(true, []);
  activeFilter = '';
  allOrders: Order[] = [];

  statusFilters: { label: string; value: string; count: number }[] = [];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getOrders().subscribe(orders => {
      this.allOrders = orders;
      this.dataSource.data = orders;
      this.buildFilters();
    });
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  buildFilters(): void {
    const counts = new Map<string, number>();
    this.allOrders.forEach(o => {
      const s = o.status || 'Unknown';
      counts.set(s, (counts.get(s) || 0) + 1);
    });
    this.statusFilters = [
      { label: 'All', value: '', count: this.allOrders.length },
      ...Array.from(counts.entries()).map(([label, count]) => ({ label, value: label, count })),
    ];
  }

  filterByStatus(status: string): void {
    this.activeFilter = status;
    this.dataSource.data = status
      ? this.allOrders.filter(o => o.status === status)
      : this.allOrders;
  }

  isAllSelected(): boolean {
    return this.selection.selected.length === this.dataSource.filteredData.length;
  }

  masterToggle(): void {
    this.isAllSelected()
      ? this.selection.clear()
      : this.dataSource.filteredData.forEach(row => this.selection.select(row));
  }

  updateStatus(id: number, status: string): void {
    this.api.updateOrderStatus(id, status).subscribe(() => {
      this.api.getOrders().subscribe(orders => {
        this.allOrders = orders;
        this.filterByStatus(this.activeFilter);
        this.buildFilters();
      });
    });
  }
}
