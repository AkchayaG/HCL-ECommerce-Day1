import { Directive, Input, HostBinding } from '@angular/core';

@Directive({
  selector: '[appStock]',
  standalone: true
})
export class StockDirective {

  @Input() appStock = 0;

  @HostBinding('style.color')
  get color(): string {
    return this.appStock <= 5 ? '#dc2626' : '#15803d';
  }

  @HostBinding('style.fontWeight')
  fontWeight = '600';
}