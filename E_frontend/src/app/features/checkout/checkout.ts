import { Component, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

import { CartService } from '../../shared/services/cart.service';
import { OrderService } from '../../shared/services/order.service';
import { AuthService } from '../../shared/services/auth.service';

@Component({
  selector: 'app-checkout',
  imports: [CurrencyPipe, DatePipe, RouterLink, ReactiveFormsModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout {
  readonly shipping = 15000;

  orderConfirmed = false;
  isSubmitting = false;
  orderData: any = null;
  orderNumber = '';

  orderDate = new Date();
  orderStatus = 'Pedido recibido';

  private fb = inject(FormBuilder);

  checkoutForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    address: ['', Validators.required],
    city: ['', Validators.required],
    payment: ['', Validators.required],
  });

  constructor(
    public cartService: CartService,
    private orderService: OrderService,
    public authService: AuthService
  ) {
    const currentUser = this.authService.currentUser();

    if (currentUser) {
      this.checkoutForm.patchValue({
        name: currentUser.name,
        email: currentUser.email
      });
    }
  }

  get total(): number {
    return this.cartService.totalPrice() + this.shipping;
  }

  submitOrder(): void {
    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      return;
    }

    if (this.isSubmitting || this.cartService.items().length === 0) {
      return;
    }

    this.isSubmitting = true;

    const order = {
      customer: this.checkoutForm.getRawValue(),
      items: this.cartService.items().map(item => ({
        product_id: item.product.id,
        quantity: item.quantity
      }))
    };

    this.orderService.createOrder(order).subscribe({
      next: (response) => {
        this.orderNumber = response.order_number;
        this.orderDate = new Date(response.created_at);
        this.orderStatus = response.status;

        this.orderData = {
          orderNumber: response.order_number,
          date: this.orderDate,
          status: response.status,
          customer: order.customer,
          items: this.cartService.items(),
          subtotal: response.subtotal,
          shipping: response.shipping,
          total: response.total
        };

        this.cartService.clearCart();

        this.orderConfirmed = true;
        this.isSubmitting = false;
      },

      error: (error) => {
        console.error('Error al registrar el pedido:', error);
        this.isSubmitting = false;

        alert(
          error.error?.detail ||
          'No se pudo registrar el pedido. Intenta nuevamente.'
        );
      }
    });
  }

  getPaymentMethodName(payment: string): string {
    switch (payment) {
      case 'card':
        return 'Tarjeta de crédito o débito';

      case 'pse':
        return 'PSE';

      case 'cash':
        return 'Pago contraentrega';

      default:
        return payment;
    }
  }

  getCityName(city: string): string {
    switch (city) {
      case 'ipiales':
        return 'Ipiales';

      case 'pasto':
        return 'Pasto';

      case 'bogota':
        return 'Bogotá';

      case 'cali':
        return 'Cali';

      case 'medellin':
        return 'Medellín';

      default:
        return city;
    }
  }
}