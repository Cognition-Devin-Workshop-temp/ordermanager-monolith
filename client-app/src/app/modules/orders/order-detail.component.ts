import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableModule } from '@angular/material/table';
import { MatDividerModule } from '@angular/material/divider';
import { ApiService } from '../../shared/services/api.service';
import { Order } from '../../shared/models';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [
    CommonModule, RouterLink, MatButtonModule, MatIconModule,
    MatTabsModule, MatMenuModule, MatTableModule, MatDividerModule,
  ],
  template: `
    <!-- Breadcrumb -->
    <nav class="breadcrumb">
      <a routerLink="/orders" class="breadcrumb-link">Order Management</a>
      <mat-icon class="breadcrumb-sep">chevron_right</mat-icon>
      <span class="breadcrumb-current">Order #{{ order?.id }}</span>
    </nav>

    <div class="detail-header">
      <h1 class="page-title">Order #{{ order?.id }}</h1>
      <div class="header-actions">
        <button mat-stroked-button [matMenuTriggerFor]="statusMenu">
          <mat-icon>edit</mat-icon> Update Status
        </button>
        <mat-menu #statusMenu="matMenu">
          <button mat-menu-item (click)="changeStatus('Processing')">Processing</button>
          <button mat-menu-item (click)="changeStatus('Shipped')">Shipped</button>
          <button mat-menu-item (click)="changeStatus('Delivered')">Delivered</button>
          <button mat-menu-item (click)="changeStatus('Cancelled')">Cancelled</button>
        </mat-menu>
        <button mat-icon-button [matMenuTriggerFor]="moreMenu">
          <mat-icon>more_vert</mat-icon>
        </button>
        <mat-menu #moreMenu="matMenu">
          <button mat-menu-item><mat-icon>print</mat-icon>Print</button>
          <button mat-menu-item><mat-icon>file_download</mat-icon>Export</button>
        </mat-menu>
      </div>
    </div>

    <mat-tab-group animationDuration="200ms">
      <mat-tab label="General Information">
        <div class="tab-content" *ngIf="order">
          <div class="detail-grid">
            <!-- Left: Order Info Card -->
            <div class="card info-card">
              <div class="info-card-header">
                <div class="order-avatar">
                  <mat-icon>receipt_long</mat-icon>
                </div>
                <span class="status-badge" [ngClass]="order.status?.toLowerCase()">{{ order.status }}</span>
              </div>

              <div class="form-grid">
                <div class="field">
                  <label>Order ID</label>
                  <span class="field-value">#{{ order.id }}</span>
                </div>
                <div class="field">
                  <label>Customer</label>
                  <span class="field-value">{{ order.customer?.name || 'N/A' }}</span>
                </div>
                <div class="field">
                  <label>Order Date</label>
                  <span class="field-value">{{ order.orderDate | date:'MM/dd/yyyy hh:mm a' }}</span>
                </div>
                <div class="field">
                  <label>Total Amount</label>
                  <span class="field-value amount">{{ order.totalAmount | currency }}</span>
                </div>
                <div class="field full-width">
                  <label>Shipping Address</label>
                  <span class="field-value">{{ order.shippingAddress || 'Not provided' }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Order Items Table -->
          <div class="card items-card">
            <h3 class="section-title">Order Items</h3>
            <table mat-table [dataSource]="order.items || []" class="items-table">
              <ng-container matColumnDef="product">
                <th mat-header-cell *matHeaderCellDef>Product</th>
                <td mat-cell *matCellDef="let item">{{ item.product?.name || 'Product #' + item.productId }}</td>
              </ng-container>
              <ng-container matColumnDef="quantity">
                <th mat-header-cell *matHeaderCellDef>Quantity</th>
                <td mat-cell *matCellDef="let item">{{ item.quantity }}</td>
              </ng-container>
              <ng-container matColumnDef="unitPrice">
                <th mat-header-cell *matHeaderCellDef>Unit Price</th>
                <td mat-cell *matCellDef="let item">{{ item.unitPrice | currency }}</td>
              </ng-container>
              <ng-container matColumnDef="lineTotal">
                <th mat-header-cell *matHeaderCellDef>Line Total</th>
                <td mat-cell *matCellDef="let item">{{ item.lineTotal | currency }}</td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="itemColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: itemColumns;"></tr>
            </table>

            <div class="total-row">
              <span>Total</span>
              <span class="total-amount">{{ order.totalAmount | currency }}</span>
            </div>
          </div>
        </div>
      </mat-tab>
      <mat-tab label="Activity">
        <div class="tab-content">
          <p class="empty-state">No activity recorded yet.</p>
        </div>
      </mat-tab>
    </mat-tab-group>

    <div class="footer-actions">
      <button mat-stroked-button routerLink="/orders">Cancel</button>
      <button mat-flat-button color="accent">Save</button>
    </div>
  `,
  styles: [`
    .breadcrumb {
      display: flex;
      align-items: center;
      gap: 4px;
      margin-bottom: 16px;
      font-size: 13px;
    }
    .breadcrumb-link {
      color: var(--color-text-secondary);
      text-decoration: none;
    }
    .breadcrumb-link:hover { color: var(--color-accent); }
    .breadcrumb-sep { font-size: 18px; color: var(--color-text-hint); }
    .breadcrumb-current { color: var(--color-text-primary); font-weight: 500; }

    .detail-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
    }
    .page-title {
      font-size: 24px;
      font-weight: 600;
      margin: 0;
    }
    .header-actions {
      display: flex;
      gap: 8px;
      align-items: center;
    }

    .tab-content { padding: 24px 0; }

    .detail-grid {
      display: grid;
      gap: 20px;
      margin-bottom: 20px;
    }
    .info-card { padding: 24px; }
    .info-card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 24px;
    }
    .order-avatar {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: #e3f2fd;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .order-avatar mat-icon { font-size: 28px; color: var(--color-accent); }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }
    .field label {
      display: block;
      font-size: 12px;
      font-weight: 500;
      color: var(--color-text-secondary);
      margin-bottom: 4px;
      text-transform: uppercase;
      letter-spacing: .5px;
    }
    .field-value {
      font-size: 15px;
      color: var(--color-text-primary);
    }
    .field-value.amount {
      font-weight: 600;
      color: var(--color-accent);
      font-size: 18px;
    }
    .full-width { grid-column: 1 / -1; }

    .items-card { padding: 20px; margin-bottom: 20px; }
    .section-title {
      font-size: 16px;
      font-weight: 600;
      margin: 0 0 16px;
    }
    .items-table { width: 100%; }
    .total-row {
      display: flex;
      justify-content: space-between;
      padding: 16px 0 0;
      border-top: 2px solid var(--color-border);
      margin-top: 8px;
      font-weight: 600;
    }
    .total-amount { color: var(--color-accent); font-size: 18px; }

    .empty-state {
      text-align: center;
      color: var(--color-text-hint);
      padding: 40px;
    }

    .footer-actions {
      display: flex;
      justify-content: space-between;
      padding: 16px 0;
      border-top: 1px solid var(--color-border);
      margin-top: 8px;
    }
  `]
})
export class OrderDetailComponent implements OnInit {
  order: Order | null = null;
  itemColumns = ['product', 'quantity', 'unitPrice', 'lineTotal'];

  constructor(private route: ActivatedRoute, private api: ApiService) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.api.getOrder(id).subscribe(order => this.order = order);
    }
  }

  changeStatus(status: string): void {
    if (this.order) {
      this.api.updateOrderStatus(this.order.id, status).subscribe(updated => {
        this.order = updated;
      });
    }
  }
}
