import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-icon',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg [attr.width]="size" [attr.height]="size" [attr.class]="'icon icon--' + name" aria-hidden="true">
      <use [attr.href]="'assets/icons/icons.svg#icon-' + name" />
    </svg>
  `,
  styles: [`
    :host { display: inline-flex; align-items: center; }
    svg { display: block; }
  `]
})
export class IconComponent {
  @Input() name!: string;
  @Input() size: number | string = 20;
}