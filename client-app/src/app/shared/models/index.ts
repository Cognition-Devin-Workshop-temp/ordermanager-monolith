export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  createdAt: string;
  orders?: Order[];
}

export interface Product {
  id: number;
  name: string;
  description: string;
  category: string;
  price: number;
  sku: string;
  createdAt: string;
  inventory?: InventoryItem;
  orderItems?: OrderItem[];
}

export interface InventoryItem {
  id: number;
  productId: number;
  product?: Product;
  quantityOnHand: number;
  reorderLevel: number;
  warehouseLocation: string;
  lastRestocked: string;
}

export interface Order {
  id: number;
  customerId: number;
  customer?: Customer;
  orderDate: string;
  status: string;
  totalAmount: number;
  shippingAddress: string;
  items?: OrderItem[];
}

export interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  product?: Product;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface CreateOrderRequest {
  customerId: number;
  items: { productId: number; quantity: number }[];
}
