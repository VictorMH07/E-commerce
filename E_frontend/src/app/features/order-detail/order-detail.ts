import { Component, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { OrderService, OrderResponse } from '../../shared/services/order.service';

@Component({
  selector: 'app-order-detail',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './order-detail.html',
  styleUrl: './order-detail.css',
})
export class OrderDetail {

  order = signal<OrderResponse | null>(null);
  loading = signal(true);
  errorMessage = signal('');

  constructor(
    private route: ActivatedRoute,
    private orderService: OrderService
  ) {
    const orderNumber = this.route.snapshot.paramMap.get  ('orderNumber');

    if (!orderNumber) {
      this.errorMessage.set('No se encontró el número del pedido.');
      this.loading.set(false);
      return;
    }

    this.orderService.getOrders().subscribe({
      next: (orders) => {
        const existingOrder = orders.find(
          order => order.order_number === orderNumber
        );

        if (!existingOrder) {
          this.errorMessage.set('No se encontró el pedido.');
          this.loading.set(false);
          return;
        }

        this.orderService.getOrderById(existingOrder.id).subscribe({
          next: (response) => {
            this.order.set(response);
            this.loading.set(false);
          },
          error: (error) => {
            console.error('Error al consultar el pedido:', error);
            this.errorMessage.set(
              error.error?.detail || 'No se pudo cargar el pedido.'
            );
            this.loading.set(false);
          }
        });
      },
      error: (error) => {
        console.error('Error al consultar el historial:', error);
        this.errorMessage.set('No se pudo consultar el historial de pedidos.');
        this.loading.set(false);
      }
    });
  }

  getCityName(city: string): string {
    switch (city) {
      case 'ipiales': return 'Ipiales';
      case 'pasto': return 'Pasto';
      case 'bogota': return 'Bogotá';
      case 'cali': return 'Cali';
      case 'medellin': return 'Medellín';
      default: return city;
    }
  }

  getPaymentMethodName(payment: string): string {
    switch (payment) {
      case 'card': return 'Tarjeta de crédito o débito';
      case 'pse': return 'PSE';
      case 'cash': return 'Pago contraentrega';
      default: return payment;
    }
  }
}