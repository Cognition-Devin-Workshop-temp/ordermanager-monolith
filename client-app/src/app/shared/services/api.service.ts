import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Customer, Product, InventoryItem, Order, CreateOrderRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  // Orders
  getOrders(): Observable<Order[]> {
    return this.http.get<Order[]>('/api/orders');
  }
  getOrder(id: number): Observable<Order> {
    return this.http.get<Order>(`/api/orders/${id}`);
  }
  createOrder(request: CreateOrderRequest): Observable<Order> {
    return this.http.post<Order>('/api/orders', request);
  }
  updateOrderStatus(id: number, status: string): Observable<Order> {
    return this.http.patch<Order>(`/api/orders/${id}/status`, { status });
  }

  // Products
  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>('/api/products');
  }
  getProduct(id: number): Observable<Product> {
    return this.http.get<Product>(`/api/products/${id}`);
  }
  getProductsByCategory(category: string): Observable<Product[]> {
    return this.http.get<Product[]>(`/api/products/category/${category}`);
  }
  createProduct(product: Partial<Product>): Observable<Product> {
    return this.http.post<Product>('/api/products', product);
  }

  // Customers
  getCustomers(): Observable<Customer[]> {
    return this.http.get<Customer[]>('/api/customers');
  }
  getCustomer(id: number): Observable<Customer> {
    return this.http.get<Customer>(`/api/customers/${id}`);
  }
  createCustomer(customer: Partial<Customer>): Observable<Customer> {
    return this.http.post<Customer>('/api/customers', customer);
  }

  // Inventory
  getInventory(): Observable<InventoryItem[]> {
    return this.http.get<InventoryItem[]>('/api/inventory');
  }
  getInventoryByProduct(productId: number): Observable<InventoryItem> {
    return this.http.get<InventoryItem>(`/api/inventory/product/${productId}`);
  }
  restockProduct(productId: number, quantity: number): Observable<InventoryItem> {
    return this.http.post<InventoryItem>(`/api/inventory/product/${productId}/restock`, { quantity });
  }
  getLowStockItems(): Observable<InventoryItem[]> {
    return this.http.get<InventoryItem[]>('/api/inventory/low-stock');
  }
}
