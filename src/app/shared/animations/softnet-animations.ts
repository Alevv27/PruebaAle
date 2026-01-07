import { animate, state, style, transition, trigger } from "@angular/animations";

export const verticalSlide = trigger(
    'vertical-slide',
    [
        state('false', style({
            background: 'blue',
            opacity: 0,
            display: 'none',
            height: '0px',
        })),
        state('true', style({
            background: 'green',
            opacity: 1,
            display: 'flex',
            height: 'auto',
        })),
        transition('false => true', animate('200ms 100ms ease-in')),
        transition('true => false', animate('200ms 100ms ease-out')),
    ]
)