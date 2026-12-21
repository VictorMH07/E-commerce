import { Injectable, effect, inject, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import { AuthService } from './auth.service';

export interface OrderSummary {
  id: number;
  order_number: string;
  subtotal: number;
  shipping: number;
  total: number;
  status: string;
  created_at: string;
}

export interface OrderItemResponse {
  id: number;
  product_id: number;
  product_name: string;
  quantity: number;
  unit_price: number;
}

export interface OrderResponse extends OrderSummary {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  shipping_city: string;
  payment_method: string;
  items: OrderItemResponse[];
}

export interface OrderCreate {
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    payment: string;
  };
  items: {
    product_id: number;
    quantity: number;
  }[];
}

@Injectable({
  providedIn: 'root',
})
export class OrderService {

  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);

  private readonly apiUrl = 'http://127.0.0.1:8000/orders';

  private readonly _orders = signal<OrderResponse[]>([]);
  readonly orders = this._orders.asReadonly();

  constructor() {
    effect(() => {
      const user = this.authService.currentUser();

      if (user) {
        this.getOrders().subscribe({
          error: (error) => {
            console.error('Error al consultar los pedidos:', error);
            this._orders.set([]);
          }
        });
      } else {
        this._orders.set([]);
      }
    });
  }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('access_token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  createOrder(order: OrderCreate): Observable<OrderResponse> {
    return this.http.post<OrderResponse>(
      `${this.apiUrl}/`,
      order,
      { headers: this.getHeaders() }
    ).pipe(
      tap(newOrder => {
        this._orders.update(orders => [newOrder, ...orders]);
      })
    );
  }

  getOrders(): Observable<OrderResponse[]> {
    return this.http.get<OrderResponse[]>(
      `${this.apiUrl}/`,
      { headers: this.getHeaders() }
    ).pipe(
      tap(orders => this._orders.set(orders))
    );
  }

  getOrderById(id: number): Observable<OrderResponse> {
    return this.http.get<OrderResponse>(
      `${this.apiUrl}/${id}`,
      { headers: this.getHeaders() }
    );
  }
}