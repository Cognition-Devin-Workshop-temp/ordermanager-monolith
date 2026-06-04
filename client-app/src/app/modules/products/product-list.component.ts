import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialogModule } from '@angular/material/dialog';
import { SelectionModel } from '@angular/cdk/collections';
import { ApiService } from '../../shared/services/api.service';
import { Product } from '../../shared/models';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatPaginatorModule, MatSortModule,
    MatButtonModule, MatIconModule, MatMenuModule, MatCheckboxModule,
    MatDialogModule,
  ],
  template: `
    <div class="page-header">
      <div class="page-title-row">
        <h1 class="page-title">Product Catalog</h1>
        <button mat-flat-button color="accent">
          <mat-icon>add</mat-icon> Add Product
        </button>
      </div>

      <div class="filter-chips">
        <button *ngFor="let cat of categories"
                class="filter-chip" [class.active]="activeCategory === cat"
                (click)="filterByCategory(cat)">
          {{ cat || 'All' }}
        </button>
      </div>
    </div>

    <div class="card table-card">
      <div class="table-toolbar">
        <mat-checkbox (change)="masterToggle()" [checked]="isAllSelected()"
                      [indeterminate]="selection.hasValue() && !isAllSelected()">
        </mat-checkbox>
        <span class="record-count">{{ dataSource.filteredData.length }} Products</span>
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

        <ng-container matColumnDef="sku">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>SKU</th>
          <td mat-cell *matCellDef="let row" class="link">{{ row.sku }}</td>
        </ng-container>

        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Name</th>
          <td mat-cell *matCellDef="let row">{{ row.name }}</td>
        </ng-container>

        <ng-container matColumnDef="category">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Category</th>
          <td mat-cell *matCellDef="let row">
            <span class="category-chip">{{ row.category }}</span>
          </td>
        </ng-container>

        <ng-container matColumnDef="price">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Price</th>
          <td mat-cell *matCellDef="let row">{{ row.price | currency }}</td>
        </ng-container>

        <ng-container matColumnDef="stock">
          <th mat-header-cell *matHeaderCellDef>Stock</th>
          <td mat-cell *matCellDef="let row">
            <span [class.low-stock]="(row.inventory?.quantityOnHand ?? 0) <= (row.inventory?.reorderLevel ?? 10)">
              {{ row.inventory?.quantityOnHand ?? 'N/A' }}
            </span>
          </td>
        </ng-container>

        <ng-container matColumnDef="actions">
          <th mat-header-cell *matHeaderCellDef>Actions</th>
          <td mat-cell *matCellDef="let row">
            <button mat-icon-button [matMenuTriggerFor]="actionMenu">
              <mat-icon>more_vert</mat-icon>
            </button>
            <mat-menu #actionMenu="matMenu">
              <button mat-menu-item><mat-icon>visibility</mat-icon> View Details</button>
              <button mat-menu-item><mat-icon>edit</mat-icon> Edit Product</button>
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

    .filter-chips { display: flex; gap: 8px; flex-wrap: wrap; }
    .filter-chip {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 6px 14px; border-radius: 20px;
      border: 1px solid var(--color-border); background: var(--color-surface);
      font-size: 13px; font-weight: 500; color: var(--color-text-secondary);
      cursor: pointer; transition: all .15s;
    }
    .filter-chip:hover { border-color: var(--color-accent); color: var(--color-accent); }
    .filter-chip.active { background: var(--color-accent); color: #fff; border-color: var(--color-accent); }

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

    .category-chip {
      padding: 2px 10px;
      background: #e8eaf6;
      border-radius: 12px;
      font-size: 12px;
      color: #3949ab;
    }

    .low-stock { color: #c62828; font-weight: 600; }
  `]
})
export class ProductListComponent implements OnInit {
  displayedColumns = ['select', 'sku', 'name', 'category', 'price', 'stock', 'actions'];
  dataSource = new MatTableDataSource<Product>([]);
  selection = new SelectionModel<Product>(true, []);
  allProducts: Product[] = [];
  categories: string[] = [];
  activeCategory = '';

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getProducts().subscribe(products => {
      this.allProducts = products;
      this.dataSource.data = products;
      const cats = new Set(products.map(p => p.category).filter(Boolean));
      this.categories = ['', ...Array.from(cats)];
    });
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  filterByCategory(category: string): void {
    this.activeCategory = category;
    this.dataSource.data = category
      ? this.allProducts.filter(p => p.category === category)
      : this.allProducts;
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
