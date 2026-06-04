import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDividerModule } from '@angular/material/divider';
import { ApiService } from '../../shared/services/api.service';
import { Customer, Product } from '../../shared/models';

@Component({
  selector: 'app-order-create',
  standalone: true,
  imports: [
    CommonModule, RouterLink, FormsModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatExpansionModule,
    MatCheckboxModule, MatDividerModule,
  ],
  template: `
    <!-- Breadcrumb -->
    <nav class="breadcrumb">
      <a routerLink="/orders" class="breadcrumb-link">Orders</a>
      <mat-icon class="breadcrumb-sep">chevron_right</mat-icon>
      <span class="breadcrumb-current">Create new order</span>
    </nav>

    <div class="create-header">
      <h1 class="page-title">Create New Order</h1>
      <div class="header-actions">
        <button mat-stroked-button>
          <mat-icon>bookmark_border</mat-icon> Save for Later
        </button>
        <button mat-icon-button matTooltip="Help"><mat-icon>help_outline</mat-icon></button>
        <button mat-icon-button routerLink="/orders"><mat-icon>close</mat-icon></button>
      </div>
    </div>

    <div class="notice">
      <mat-icon class="notice-icon">info</mat-icon>
      Required fields will complete steps. They are automatically saved.
    </div>

    <mat-accordion multi>
      <!-- General Information -->
      <mat-expansion-panel expanded>
        <mat-expansion-panel-header>
          <mat-panel-title>
            <mat-icon class="section-check">check_circle</mat-icon>
            General Information
          </mat-panel-title>
          <mat-panel-description>Fill in the general details of your order</mat-panel-description>
        </mat-expansion-panel-header>

        <div class="form-grid">
          <mat-form-field appearance="outline">
            <mat-label>Customer</mat-label>
            <mat-select [(ngModel)]="selectedCustomerId">
              <mat-option *ngFor="let c of customers" [value]="c.id">{{ c.name }}</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Shipping Address</mat-label>
            <input matInput [(ngModel)]="shippingAddress" placeholder="Enter shipping address" />
          </mat-form-field>
        </div>
      </mat-expansion-panel>

      <!-- Product Selection -->
      <mat-expansion-panel expanded>
        <mat-expansion-panel-header>
          <mat-panel-title>
            <mat-icon class="section-check">check_circle</mat-icon>
            Product Information
          </mat-panel-title>
          <mat-panel-description>Add the products for this order</mat-panel-description>
        </mat-expansion-panel-header>

        <div *ngFor="let item of orderItems; let i = index" class="item-row">
          <mat-form-field appearance="outline" class="product-field">
            <mat-label>Product</mat-label>
            <mat-select [(ngModel)]="item.productId">
              <mat-option *ngFor="let p of products" [value]="p.id">
                {{ p.name }} ({{ p.price | currency }})
              </mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline" class="qty-field">
            <mat-label>Quantity</mat-label>
            <input matInput type="number" [(ngModel)]="item.quantity" min="1" />
          </mat-form-field>

          <button mat-icon-button color="warn" (click)="removeItem(i)" *ngIf="orderItems.length > 1">
            <mat-icon>delete</mat-icon>
          </button>
        </div>

        <button mat-stroked-button color="accent" (click)="addItem()">
          <mat-icon>add</mat-icon> Add Product
        </button>
      </mat-expansion-panel>

      <!-- Summary -->
      <mat-expansion-panel>
        <mat-expansion-panel-header>
          <mat-panel-title>
            <mat-icon class="section-check">check_circle</mat-icon>
            Review & Submit
          </mat-panel-title>
          <mat-panel-description>Review your order before submitting</mat-panel-description>
        </mat-expansion-panel-header>

        <div class="summary">
          <p><strong>Customer:</strong> {{ getCustomerName() }}</p>
          <p><strong>Items:</strong> {{ orderItems.length }}</p>
          <p><strong>Shipping:</strong> {{ shippingAddress || 'Not specified' }}</p>
        </div>
      </mat-expansion-panel>
    </mat-accordion>

    <div class="footer-actions">
      <button mat-stroked-button routerLink="/orders">Cancel</button>
      <button mat-flat-button color="accent" (click)="submitOrder()" [disabled]="!isValid()">
        Submit Order
      </button>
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

    .create-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
    }
    .page-title { font-size: 24px; font-weight: 600; margin: 0; }
    .header-actions { display: flex; align-items: center; gap: 8px; }

    .notice {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      background: #fff3e0;
      border-radius: 8px;
      font-size: 13px;
      color: #e65100;
      margin-bottom: 20px;
    }
    .notice-icon { color: #ff9800; }

    .section-check { color: var(--color-accent); margin-right: 8px; }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      padding: 8px 0;
    }

    .item-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 8px;
    }
    .product-field { flex: 2; }
    .qty-field { flex: 1; max-width: 120px; }

    .summary {
      padding: 8px 0;
      line-height: 2;
    }

    .footer-actions {
      display: flex;
      justify-content: space-between;
      padding: 20px 0;
      border-top: 1px solid var(--color-border);
      margin-top: 20px;
    }
  `]
})
export class OrderCreateComponent implements OnInit {
  customers: Customer[] = [];
  products: Product[] = [];
  selectedCustomerId: number | null = null;
  shippingAddress = '';
  orderItems: { productId: number | null; quantity: number }[] = [{ productId: null, quantity: 1 }];

  constructor(private api: ApiService, private router: Router) {}

  ngOnInit(): void {
    this.api.getCustomers().subscribe(c => this.customers = c);
    this.api.getProducts().subscribe(p => this.products = p);
  }

  addItem(): void {
    this.orderItems.push({ productId: null, quantity: 1 });
  }

  removeItem(index: number): void {
    this.orderItems.splice(index, 1);
  }

  getCustomerName(): string {
    const c = this.customers.find(c => c.id === this.selectedCustomerId);
    return c ? c.name : 'Not selected';
  }

  isValid(): boolean {
    return !!this.selectedCustomerId &&
      this.orderItems.length > 0 &&
      this.orderItems.every(i => !!i.productId && i.quantity > 0);
  }

  submitOrder(): void {
    if (!this.isValid()) return;
    this.api.createOrder({
      customerId: this.selectedCustomerId!,
      items: this.orderItems.map(i => ({ productId: i.productId!, quantity: i.quantity })),
    }).subscribe(() => {
      this.router.navigate(['/orders']);
    });
  }
}
