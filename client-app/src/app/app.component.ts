import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatBadgeModule } from '@angular/material/badge';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatIconModule,
    MatTooltipModule,
    MatBadgeModule,
    MatMenuModule,
    MatButtonModule,
  ],
  template: `
    <!-- Top Navigation Bar -->
    <header class="topbar">
      <div class="topbar-left">
        <button class="topbar-menu-btn" (click)="sidebarExpanded = !sidebarExpanded">
          <mat-icon>menu</mat-icon>
        </button>
        <span class="topbar-brand">
          <span class="brand-odyssey">Odyssey</span><span class="brand-one">ONE</span>
        </span>
      </div>

      <div class="topbar-search">
        <div class="search-wrapper">
          <span class="search-prefix">All</span>
          <mat-icon class="search-divider-icon">expand_more</mat-icon>
          <input type="text" placeholder="Search" class="search-input" />
          <mat-icon class="search-clear">close</mat-icon>
        </div>
      </div>

      <div class="topbar-right">
        <button mat-icon-button [matBadge]="6" matBadgeColor="warn" matBadgeSize="small">
          <mat-icon>notifications_none</mat-icon>
        </button>
        <div class="user-profile" [matMenuTriggerFor]="userMenu">
          <div class="user-avatar">AC</div>
          <div class="user-info">
            <span class="user-name">Amy Cook</span>
            <span class="user-role">Admin</span>
          </div>
          <mat-icon class="user-chevron">expand_more</mat-icon>
        </div>
        <mat-menu #userMenu="matMenu">
          <button mat-menu-item><mat-icon>person</mat-icon>Profile</button>
          <button mat-menu-item><mat-icon>settings</mat-icon>Settings</button>
          <button mat-menu-item><mat-icon>logout</mat-icon>Logout</button>
        </mat-menu>
      </div>
    </header>

    <!-- Sidebar + Main Content -->
    <div class="app-body">
      <nav class="sidebar" [class.expanded]="sidebarExpanded">
        <a routerLink="/orders" routerLinkActive="active" matTooltip="Orders" matTooltipPosition="right"
           [matTooltipDisabled]="sidebarExpanded" class="sidebar-item">
          <mat-icon>shopping_cart</mat-icon>
          <span class="sidebar-label" *ngIf="sidebarExpanded">Orders</span>
        </a>
        <a routerLink="/products" routerLinkActive="active" matTooltip="Products" matTooltipPosition="right"
           [matTooltipDisabled]="sidebarExpanded" class="sidebar-item">
          <mat-icon>inventory_2</mat-icon>
          <span class="sidebar-label" *ngIf="sidebarExpanded">Products</span>
        </a>
        <a routerLink="/customers" routerLinkActive="active" matTooltip="Customers" matTooltipPosition="right"
           [matTooltipDisabled]="sidebarExpanded" class="sidebar-item">
          <mat-icon>people</mat-icon>
          <span class="sidebar-label" *ngIf="sidebarExpanded">Customers</span>
        </a>
        <a routerLink="/inventory" routerLinkActive="active" matTooltip="Inventory" matTooltipPosition="right"
           [matTooltipDisabled]="sidebarExpanded" class="sidebar-item">
          <mat-icon>warehouse</mat-icon>
          <span class="sidebar-label" *ngIf="sidebarExpanded">Inventory</span>
        </a>
        <div class="sidebar-spacer"></div>
        <a href="javascript:void(0)" class="sidebar-item" matTooltip="Settings" matTooltipPosition="right"
           [matTooltipDisabled]="sidebarExpanded">
          <mat-icon>settings</mat-icon>
          <span class="sidebar-label" *ngIf="sidebarExpanded">Settings</span>
        </a>
      </nav>

      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      height: 100vh;
      overflow: hidden;
    }

    /* ── Top Bar ── */
    .topbar {
      display: flex;
      align-items: center;
      height: var(--topbar-height);
      background: var(--color-primary);
      color: #fff;
      padding: 0 16px;
      z-index: 100;
      flex-shrink: 0;
    }
    .topbar-left {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 180px;
    }
    .topbar-menu-btn {
      background: none;
      border: none;
      color: #fff;
      cursor: pointer;
      display: flex;
      align-items: center;
      padding: 4px;
      border-radius: 4px;
    }
    .topbar-menu-btn:hover { background: rgba(255,255,255,.1); }
    .topbar-brand {
      font-size: 18px;
      font-weight: 600;
      letter-spacing: .5px;
    }
    .brand-odyssey { font-weight: 400; opacity: .9; }
    .brand-one { font-weight: 700; }

    .topbar-search {
      flex: 1;
      display: flex;
      justify-content: center;
      padding: 0 24px;
    }
    .search-wrapper {
      display: flex;
      align-items: center;
      background: rgba(255,255,255,.12);
      border: 1px solid rgba(255,255,255,.2);
      border-radius: 6px;
      padding: 0 12px;
      height: 36px;
      width: 100%;
      max-width: 480px;
      transition: background .2s;
    }
    .search-wrapper:focus-within {
      background: rgba(255,255,255,.2);
      border-color: rgba(255,255,255,.4);
    }
    .search-prefix {
      font-size: 13px;
      font-weight: 500;
      padding-right: 4px;
      opacity: .8;
    }
    .search-divider-icon {
      font-size: 18px;
      opacity: .6;
      margin-right: 8px;
    }
    .search-input {
      flex: 1;
      background: none;
      border: none;
      outline: none;
      color: #fff;
      font-size: 14px;
    }
    .search-input::placeholder { color: rgba(255,255,255,.5); }
    .search-clear {
      font-size: 18px;
      opacity: .5;
      cursor: pointer;
    }

    .topbar-right {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 180px;
      justify-content: flex-end;
    }
    .topbar-right .mat-mdc-icon-button { color: #fff; }

    .user-profile {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      padding: 4px 8px;
      border-radius: 6px;
      transition: background .2s;
    }
    .user-profile:hover { background: rgba(255,255,255,.1); }
    .user-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: #5c6bc0;
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 600;
    }
    .user-info {
      display: flex;
      flex-direction: column;
      line-height: 1.2;
    }
    .user-name { font-size: 13px; font-weight: 500; }
    .user-role { font-size: 11px; opacity: .7; }
    .user-chevron { font-size: 18px; opacity: .7; }

    /* ── Layout ── */
    .app-body {
      display: flex;
      flex: 1;
      overflow: hidden;
    }

    /* ── Sidebar ── */
    .sidebar {
      width: var(--sidebar-width);
      background: var(--color-surface);
      border-right: 1px solid var(--color-border);
      display: flex;
      flex-direction: column;
      padding: 8px 0;
      transition: width .2s ease;
      overflow: hidden;
      flex-shrink: 0;
    }
    .sidebar.expanded { width: 200px; }

    .sidebar-item {
      display: flex;
      align-items: center;
      gap: 12px;
      height: 44px;
      padding: 0 16px;
      color: var(--color-text-secondary);
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
      transition: all .15s;
      white-space: nowrap;
      border-left: 3px solid transparent;
    }
    .sidebar-item:hover {
      background: var(--color-bg);
      color: var(--color-accent);
    }
    .sidebar-item.active {
      color: var(--color-accent);
      background: #e8f0fe;
      border-left-color: var(--color-accent);
    }
    .sidebar-item .mat-icon { font-size: 22px; width: 22px; height: 22px; }
    .sidebar-label { font-size: 14px; }
    .sidebar-spacer { flex: 1; }

    /* ── Main ── */
    .main-content {
      flex: 1;
      overflow-y: auto;
      padding: 24px;
      background: var(--color-bg);
    }
  `]
})
export class AppComponent {
  title = 'OrderManager';
  sidebarExpanded = false;
}
