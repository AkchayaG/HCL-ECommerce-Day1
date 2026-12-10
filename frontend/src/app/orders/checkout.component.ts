import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';

import {
  ReactiveFormsModule,
  FormBuilder,
  FormControl,
  Validators,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';

import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { OrderService, Order } from './order.service';
import { CartResponse } from '../shopping/shopping.service';

export function addressValidator(
  control: AbstractControl
): ValidationErrors | null {

  return String(control.value ?? '').trim().length >= 10
    ? null
    : { invalidAddress: true };
}

@Component({
  selector: 'app-checkout',
  standalone: true,

  imports: [
    ReactiveFormsModule,
    CurrencyPipe,
    DatePipe,
    RouterLink
  ],

  template: `

    <section class="panel management">

      <h1>Checkout</h1>

      <a routerLink="/customer/products">
        Back to Shopping
      </a>

      @if (cart(); as c) {

        <h2>Order Summary</h2>

        @for (item of c.items; track item.id) {

          <p>
            {{ item.name }} × {{ item.quantity }}
            — {{ item.total | currency:'INR' }}
          </p>

        } @empty {

          <p>Your cart is empty.</p>

        }

        <h2>
          Total: {{ c.totalAmount | currency:'INR' }}
        </h2>

      }

      <form [formGroup]="form"
            (ngSubmit)="placeOrder()">

        <label>Delivery Address</label>

        <input formControlName="address"
               placeholder="Enter your full address">

        @if (form.controls.address.touched &&
             form.controls.address.invalid) {

          <p class="validation">
            Enter minimum 10 characters.
          </p>

        }

        <label>Phone Number</label>

        <input type="tel"
               formControlName="phone"
               placeholder="10-digit mobile number">

        @if (form.controls.phone.touched &&
             form.controls.phone.invalid) {

          <p class="validation">
            Enter a valid 10-digit phone number.
          </p>

        }

        <label>Payment Method</label>

        <select formControlName="paymentMethod">

          <option value="COD">
            Cash on Delivery
          </option>

          <option value="SIMULATED_CARD">
            Card Payment (Simulation)
          </option>

        </select>

        <div formArrayName="notes">

          <label>Delivery Notes (Optional)</label>

          @for (note of notes.controls; track note; let i = $index) {

            <input [formControlName]="i"
                   placeholder="Delivery instruction">

            <button type="button"
                    class="delete-btn"
                    (click)="removeNote(i)">
              Remove Note
            </button>

          }

        </div>

        <button type="button"
                class="button"
                [disabled]="notes.length >= 3"
                (click)="addNote()">

          + Add Delivery Note

        </button>

        <button type="submit"
                class="button"
                [disabled]="form.invalid ||
                            busy() ||
                            !cart()?.items?.length">

          {{ busy() ? 'Processing...' : 'Place Order' }}

        </button>

      </form>

      <p role="status">{{ message() }}</p>

    </section>

    <section class="panel management">

      <h1>My Order History</h1>

      @for (order of orders(); track order.id) {

        <div class="order-card">

          <h2>Order #{{ order.id }}</h2>

          <p>
            Date: {{ order.orderDate | date:'medium' }}
          </p>

          <p>
            Order Status: {{ order.status }}
          </p>

          <p>
            Payment Method: {{ order.paymentMethod }}
          </p>

          <p>
            Payment Status: {{ order.paymentStatus }}
          </p>

          @for (item of order.items; track $index) {

            <p>
              {{ item.productName }} × {{ item.quantity }}
              — {{ item.total | currency:'INR' }}
            </p>

          }

          <h3>
            Total: {{ order.totalAmount | currency:'INR' }}
          </h3>

          @if (order.status === 'Placed') {

            <button class="delete-btn"
                    [disabled]="busy()"
                    (click)="cancelOrder(order.id)">

              Cancel Order

            </button>

          }

        </div>

      } @empty {

        <p>No orders available.</p>

      }

    </section>
  `,

  styles: [`

    .order-card {
      border: 1px solid #dce5da;
      border-radius: 12px;
      padding: 20px;
      margin: 18px 0;
    }

    .validation {
      color: #b91c1c;
    }

    section {
      margin-bottom: 20px;
    }

  `]
})
export class CheckoutComponent implements OnInit {

  private service = inject(OrderService);

  private fb = inject(FormBuilder).nonNullable;

  orders = signal<Order[]>([]);

  cart = signal<CartResponse | null>(null);

  message = signal('');

  busy = signal(false);

  form = this.fb.group({

    address: ['', [
      Validators.required,
      Validators.maxLength(500),
      addressValidator
    ]],

    phone: ['', [
      Validators.required,
      Validators.pattern(/^[0-9]{10}$/)
    ]],

    paymentMethod: ['COD', Validators.required],

    notes: this.fb.array<string>([])
  });

  get notes() {
    return this.form.controls.notes;
  }

  ngOnInit(): void {
    this.loadData();
  }

  addNote(): void {

    if (this.notes.length >= 3) return;

    this.notes.push(
      new FormControl('', {
        nonNullable: true,
        validators: [Validators.maxLength(100)]
      })
    );
  }

  removeNote(index: number): void {

    this.notes.removeAt(index);
  }

  loadData(): void {

    this.service.getCart().subscribe({

      next: data => this.cart.set(data),

      error: () =>
        this.message.set('Unable to load cart')
    });

    this.service.getOrders().subscribe({

      next: data => this.orders.set(data),

      error: () =>
        this.message.set('Unable to load orders')
    });
  }

  placeOrder(): void {

    if (
      this.form.invalid ||
      this.busy() ||
      !this.cart()?.items.length
    ) {

      this.form.markAllAsTouched();

      return;
    }

    this.busy.set(true);

    const request = this.form.getRawValue();

    request.notes = request.notes.filter(
      note => note.trim().length > 0
    );

    this.service.checkout(request).pipe(

      finalize(() => this.busy.set(false))

    ).subscribe({

      next: order => {

        this.message.set(
          'Order placed successfully! Order #' +
          order.orderId
        );

        this.form.reset();

        this.notes.clear();

        this.loadData();
      },

      error: err => this.message.set(
        err.error?.message || 'Checkout failed'
      )
    });
  }

  cancelOrder(id: number): void {

    if (
      this.busy() ||
      !confirm('Cancel this order?')
    ) return;

    this.busy.set(true);

    this.service.cancelOrder(id).pipe(

      finalize(() => this.busy.set(false))

    ).subscribe({

      next: () => {

        this.message.set(
          'Order cancelled successfully'
        );

        this.loadData();
      },

      error: err => this.message.set(
        err.error?.message || 'Cancellation failed'
      )
    });
  }
}