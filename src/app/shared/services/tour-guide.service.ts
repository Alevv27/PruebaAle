import Shepherd from 'shepherd.js';
import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class TourGuideService {

    private tour: Shepherd.Tour | null = null;
    private steps: Shepherd.Step[] = [];
    next: string;
    back: string;
    end: string;
    constructor() {
        this.tour = new Shepherd.Tour({
            defaultStepOptions: {
                cancelIcon: {
                    enabled: true
                },
                classes: 'guide',
                scrollTo: { behavior: 'smooth', block: 'center' },
                when: {
                    show() {
                        const currentStep = Shepherd.activeTour?.getCurrentStep();
                        const currentStepElement = currentStep?.getElement();
                        const header = currentStepElement?.querySelector('.shepherd-header');
                        const progress = document.createElement('span');
                        progress.style['margin-right'] = '12px';
                        progress.style['color'] = 'white';
                        const x = Shepherd.activeTour?.steps.indexOf(currentStep) + 1;
                        const y = Shepherd.activeTour?.steps.length;

                        progress.innerText = `${Shepherd.activeTour?.steps.indexOf(currentStep) + 1}/${Shepherd.activeTour?.steps.length}`;
                        header?.insertBefore(progress, currentStepElement.querySelector('.shepherd-cancel-icon'));
                    }
                }
            },
            useModalOverlay: true,
            exitOnEsc: true,
        });
    }
    culminarTour() {
        this.tour.complete();
    }
    /** Traduccion de los botones */
    buttonTranslate(idioma: string) {
        switch (idioma) {
            case 'en':
                this.next = 'Next';
                this.back = 'Back';
                this.end = 'Finish';
                break;
            case 'pt':
                this.next = 'Próximo';
                this.back = 'Voltar';
                this.end = 'Fim';
                break;
            default:
                this.next = 'Siguiente';
                this.back = 'Regresar';
                this.end = 'Terminar';
        }
    }
    /** Tipos de pasos:
        1: Paso Inicial
        2: Paso Intermedio
        3: Paso Final
        4: Paso Inicial Big
        5: Paso Intermedio Big
        6: Paso Final Big
        7: Paso Unico
    **/
    añadirPasos(titulo: string, texto: string, elemento: string, posicion: any, tipo: any) {
        switch (tipo) {
            case 1:
                this.steps.push(this.tour.addStep({
                    title: titulo,
                    text: texto,
                    attachTo: { element: elemento, on: posicion },
                    classes: posicion,
                    buttons: [
                        {
                            text: this.next,
                            action: this.tour.next
                        }
                    ]
                }));
                break;
            case 2:
                this.steps.push(this.tour.addStep({
                    title: titulo,
                    text: texto,
                    attachTo: { element: elemento, on: posicion },
                    classes: posicion,
                    buttons: [
                        {
                            text: this.back,
                            action: this.tour.back
                        },
                        {
                            text: this.next,
                            action: this.tour.next
                        }
                    ]
                }));
                break;
            case 3:
                this.steps.push(this.tour.addStep({
                    title: titulo,
                    text: texto,
                    attachTo: { element: elemento, on: posicion },
                    classes: posicion,
                    buttons: [
                        {
                            text: this.back,
                            action: this.tour.back
                        },
                        {
                            text: this.end,
                            action: this.tour.complete
                        }
                    ]
                }));
                break;
            case 4:
                this.steps.push(this.tour.addStep({
                    title: titulo,
                    text: texto,
                    attachTo: { element: elemento, on: posicion },
                    classes: 'big-step',
                    buttons: [
                        {
                            text: this.next,
                            action: this.tour.next
                        }
                    ]
                }));
                break;
            case 5:
                this.steps.push(this.tour.addStep({
                    title: titulo,
                    text: texto,
                    attachTo: { element: elemento, on: posicion },
                    classes: 'big-step',
                    buttons: [
                        {
                            text: this.back,
                            action: this.tour.back
                        },
                        {
                            text: this.next,
                            action: this.tour.next
                        }
                    ]
                }));
                break;
            case 6:
                this.steps.push(this.tour.addStep({
                    title: titulo,
                    text: texto,
                    attachTo: { element: elemento, on: posicion },
                    classes: 'big-step',
                    buttons: [
                        {
                            text: this.back,
                            action: this.tour.back
                        },
                        {
                            text: this.end,
                            action: this.tour.complete
                        }
                    ]
                }));
                break;
            case 7:
                this.steps.push(this.tour.addStep({
                    title: titulo,
                    text: texto,
                    attachTo: null,
                    classes: posicion,
                    buttons: [
                        {
                            text: this.end,
                            action: this.tour.complete
                        }
                    ]
                }));
                break;
        }
    }
    removeAllSteps() {
        for (let step of this.steps) {
            this.tour.removeStep(step.id);
        }
        this.steps = [];
    }
    startTour() {
        this.tour.start();
        this.tour.on('complete', () => {
            this.removeAllSteps();
        });

        this.tour.on('cancel', () => {
            this.removeAllSteps();
        });
    }
}