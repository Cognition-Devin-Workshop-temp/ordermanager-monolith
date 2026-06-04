import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { SelectionModel } from '@angular/cdk/collections';
import { ApiService } from '../../shared/services/api.service';
import { InventoryItem } from '../../shared/models';

@Component({
  selector: 'app-inventory-list',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatPaginatorModule, MatSortModule,
    MatButtonModule, MatIconModule, MatMenuModule, MatCheckboxModule,
    MatProgressBarModule,
  ],
  template: `
    <div class="page-header">
      <div class="page-title-row">
        <h1 class="page-title">Inventory Dashboard</h1>
        <button mat-flat-button color="accent">
          <mat-icon>add</mat-icon> Restock Items
        </button>
      </div>

      <!-- Summary Cards -->
      <div class="summary-grid">
        <div class="summary-card">
          <div class="summary-icon" style="background:#e3f2fd;color:#1565c0">
            <mat-icon>inventory_2</mat-icon>
          </div>
          <div class="summary-info">
            <span class="summary-value">{{ totalItems }}</span>
            <span class="summary-label">Total Items</span>
          </div>
        </div>
        <div class="summary-card">
          <div class="summary-icon" style="background:#e8f5e9;color:#2e7d32">
            <mat-icon>check_circle</mat-icon>
          </div>
          <div class="summary-info">
            <span class="summary-value">{{ inStockCount }}</span>
            <span class="summary-label">In Stock</span>
          </div>
        </div>
        <div class="summary-card">
          <div class="summary-icon" style="background:#fff3e0;color:#e65100">
            <mat-icon>warning</mat-icon>
          </div>
          <div class="summary-info">
            <span class="summary-value">{{ lowStockCount }}</span>
            <span class="summary-label">Low Stock</span>
          </div>
        </div>
        <div class="summary-card">
          <div class="summary-icon" style="background:#ffebee;color:#c62828">
            <mat-icon>error</mat-icon>
          </div>
          <div class="summary-info">
            <span class="summary-value">{{ outOfStockCount }}</span>
            <span class="summary-label">Out of Stock</span>
          </div>
        </div>
      </div>
    </div>

    <div class="card table-card">
      <div class="table-toolbar">
        <mat-checkbox (change)="masterToggle()" [checked]="isAllSelected()"
                      [indeterminate]="selection.hasValue() && !isAllSelected()">
        </mat-checkbox>
        <span class="record-count">{{ dataSource.filteredData.length }} Inventory Items</span>
        <div class="toolbar-spacer"></div>
        <button mat-stroked-button class="toolbar-btn" (click)="showLowStockOnly = !showLowStockOnly; applyFilter()">
          <mat-icon>{{ showLowStockOnly ? 'filter_list_off' : 'filter_list' }}</mat-icon>
          {{ showLowStockOnly ? 'Show All' : 'Low Stock Only' }}
        </button>
        <button mat-stroked-button class="toolbar-btn">
          <mat-icon>file_download</mat-icon> Export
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

        <ng-container matColumnDef="product">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Product</th>
          <td mat-cell *matCellDef="let row">
            <span class="link">{{ row.product?.name || 'Product #' + row.productId }}</span>
          </td>
        </ng-container>

        <ng-container matColumnDef="quantityOnHand">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>On Hand</th>
          <td mat-cell *matCellDef="let row">
            <div class="stock-cell">
              <span [class.low-stock]="row.quantityOnHand <= row.reorderLevel"
                    [class.out-of-stock]="row.quantityOnHand === 0">
                {{ row.quantityOnHand }}
              </span>
              <mat-progress-bar [value]="getStockPercent(row)" [color]="getStockColor(row)"
                                class="stock-bar"></mat-progress-bar>
            </div>
          </td>
        </ng-container>

        <ng-container matColumnDef="reorderLevel">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Reorder Level</th>
          <td mat-cell *matCellDef="let row">{{ row.reorderLevel }}</td>
        </ng-container>

        <ng-container matColumnDef="warehouseLocation">
          <th mat-header-cell *matHeaderCellDef>Location</th>
          <td mat-cell *matCellDef="let row">{{ row.warehouseLocation }}</td>
        </ng-container>

        <ng-container matColumnDef="lastRestocked">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Last Restocked</th>
          <td mat-cell *matCellDef="let row">{{ row.lastRestocked | date:'MM/dd/yyyy' }}</td>
        </ng-container>

        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Actions</th>
          <td mat-cell *matCellDef="let row">
            <button mat-icon-button [matMenuTriggerFor]="actionMenu">
              <mat-icon>more_vert</mat-icon>
            </button>
            <mat-menu #actionMenu="matMenu">
              <button mat-menu-item (click)="restock(row.productId, 50)">
                <mat-icon>add_box</mat-icon> Restock (+50)
              </button>
              <button mat-menu-item><mat-icon>edit</mat-icon> Edit</button>
              <button mat-menu-item><mat-icon>history</mat-icon> History</button>
            </mat-menu>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"
            [class.low-stock-row]="row.quantityOnHand <= row.reorderLevel"></tr>
      </table>

      <mat-paginator [pageSizeOptions]="[10, 25, 50]" [pageSize]="10"
                     showFirstLastButtons></mat-paginator>
    </div>
  `,
  styles: [`
    .page-header { margin-bottom: 20px; }
    .page-title-row {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 20px;
    }
    .page-title { font-size: 24px; font-weight: 600; margin: 0; }

    .summary-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-bottom: 4px;
    }
    .summary-card {
      display: flex;
      align-items: center;
      gap: 16px;
      background: var(--color-surface);
      padding: 20px;
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-sm);
      border: 1px solid var(--color-border-light);
    }
    .summary-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .summary-icon mat-icon { font-size: 24px; }
    .summary-info { display: flex; flex-direction: column; }
    .summary-value { font-size: 24px; font-weight: 700; line-height: 1.2; }
    .summary-label { font-size: 13px; color: var(--color-text-secondary); }

    .table-card { padding: 0; overflow: hidden; }
    .table-toolbar {
      display: flex; align-items: center; gap: 12px;
      padding: 12px 16px; border-bottom: 1px solid var(--color-border-light);
    }
    .record-count { font-size: 13px; color: var(--color-text-secondary); }
    .toolbar-spacer { flex: 1; }
    .toolbar-btn { font-size: 13px !important; }
    .data-table { width: 100%; }

    .link { color: var(--color-accent); font-weight: 500; }

    .stock-cell { display: flex; align-items: center; gap: 12px; }
    .stock-bar { width: 60px; height: 6px; }
    .low-stock { color: #e65100; font-weight: 600; }
    .out-of-stock { color: #c62828; font-weight: 600; }
    .low-stock-row { background: #fffde7 !important; }
  `]
})
export class InventoryListComponent implements OnInit {
  displayedColumns = ['select', 'product', 'quantityOnHand', 'reorderLevel', 'warehouseLocation', 'lastRestocked', 'actions'];
  dataSource = new MatTableDataSource<InventoryItem>([]);
  selection = new SelectionModel<InventoryItem>(true, []);
  allItems: InventoryItem[] = [];
  showLowStockOnly = false;

  totalItems = 0;
  inStockCount = 0;
  lowStockCount = 0;
  outOfStockCount = 0;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getInventory().subscribe(items => {
      this.allItems = items;
      this.dataSource.data = items;
      this.calculateSummary();
    });
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  calculateSummary(): void {
    this.totalItems = this.allItems.length;
    this.outOfStockCount = this.allItems.filter(i => i.quantityOnHand === 0).length;
    this.lowStockCount = this.allItems.filter(i => i.quantityOnHand > 0 && i.quantityOnHand <= i.reorderLevel).length;
    this.inStockCount = this.allItems.filter(i => i.quantityOnHand > i.reorderLevel).length;
  }

  applyFilter(): void {
    this.dataSource.data = this.showLowStockOnly
      ? this.allItems.filter(i => i.quantityOnHand <= i.reorderLevel)
      : this.allItems;
  }

  getStockPercent(item: InventoryItem): number {
    const max = Math.max(item.reorderLevel * 3, item.quantityOnHand, 1);
    return Math.min((item.quantityOnHand / max) * 100, 100);
  }

  getStockColor(item: InventoryItem): string {
    if (item.quantityOnHand === 0) return 'warn';
    if (item.quantityOnHand <= item.reorderLevel) return 'accent';
    return 'primary';
  }

  restock(productId: number, quantity: number): void {
    this.api.restockProduct(productId, quantity).subscribe(() => {
      this.api.getInventory().subscribe(items => {
        this.allItems = items;
        this.applyFilter();
        this.calculateSummary();
      });
    });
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
