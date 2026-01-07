import { Component, ElementRef, OnInit, ViewChild, Renderer2 } from "@angular/core";
import { TranslateService } from "@ngx-translate/core";
import { LocalStoreService } from "app/shared/services/local-store.service";
import { Chatbot } from "app/shared/language/chatbot.properties";
import { AnyARecord } from "dns";

@Component({
  selector: 'app-chat-support',
  templateUrl: './chat-support.component.html',
  styleUrls: ['./chat-support.component.css'],
})

export class ChatSupportComponent implements OnInit {
  @ViewChild('messageContainer') private messageContainer: ElementRef;

  cancelDisabled: boolean
  confirmLabel: string
  showChat = false;
  messages = [];
  currentMessage: any;
  inputValue = '';
  showOption: any;
  optionsMessage: any;
  information: any;
  dropbar = true;
  nameBot = 'Sofia';
  policy = false;
  context = [];
  lastMessageUser: any;
  idioma: any;
  traduccion = Chatbot;
  idleTimeoutId: any;
  showStart = false;
  mostrarOpciones = false;
  minimize = false;
  welcomeMsg: string;

  constructor(
    public translate: TranslateService,
    private localStorage: LocalStoreService,
  ) { }

  ngOnInit(): void {
    this.idioma = this.localStorage.getItem('idioma');
    this.addWelcomeMessage();
    this.showStart = false;
    this.welcomeMsg = `${this.traduccion[this.idioma].bienvenido}`
  }

  ngAfterViewChecked() {
    /**Si dropbar es true la barra se despliega al ultimo mensaje.*/
    if (this.dropbar) {
      this.scrollToBottom();
      this.dropbar = false;
    }
  }

  toggleOpciones() {
    this.mostrarOpciones = !this.mostrarOpciones;
  }

  clearChat() {
    setTimeout(() => {
      this.messages = [];
      this.toggleOpciones();
      if (this.policy) {
        this.showOptions(4);
      } else {
        this.addWelcomeMessage();
      }
    }, 300);
  }

  traducir() {
    this.idioma = this.localStorage.getItem('idioma');
    this.mostrarOpciones = !this.mostrarOpciones;
  }

  /**Se despliega el scroll hasta el ultimo mensaje.*/
  scrollToBottom(): void {
    this.dropbar = true;
    try {
      //this.messageContainer.nativeElement.scrollTop = this.messageContainer.nativeElement.scrollHeight;
      this.messageContainer.nativeElement.scrollTo({
        top: this.messageContainer.nativeElement.scrollHeight,
        behavior: 'smooth'
      });
    } catch (err) { }
  }

  toggleChat() {
    this.idioma = this.localStorage.getItem('idioma');
    this.scrollToBottom();
    this.showChat = !this.showChat;
    this.showStart = true;

    this.mostrarOpciones = !this.mostrarOpciones === true ? false : false;

  }

  cambiarIdioma(idioma: any) {
    this.idioma = idioma;
  }

  minimizeChatBot() {
    this.minimize = !this.minimize;
  }

  addWelcomeMessage() {
    const welcomeMessage = {
      content: `${this.traduccion[this.idioma].saludo}`,
      sentByUser: false,
      timestamp: `${new Date().getHours()}:${new Date().getMinutes()}`
    };
    this.messages.push(welcomeMessage);
    this.showButtonsPrivacity();
  }

  showButtonsPrivacity() {
    this.optionsMessage = {
      sentByUser: false,
      timestamp: `${new Date().getHours()}:${new Date().getMinutes()}`,
      policy: [
        { label: `${this.traduccion[this.idioma].aceptar}`, value: 's' },
        { label: `${this.traduccion[this.idioma].negar}`, value: 'n' },
      ]
    };
    this.messages.push(this.optionsMessage);

  }

  /**Mensajes de usuario */
  addUserMessage(optionValue: any) {
    if (!optionValue || optionValue === null) {
      const userMessage = {
        content: this.inputValue,
        sentByUser: true,
        timestamp: `${new Date().getHours()}:${new Date().getMinutes()}`
      };
      this.messages.push(userMessage);

      /*Si acepta la politica continua la conversacion */
      if (this.policy) {
        this.addResponse(userMessage.content.trim().toLowerCase().replace(/\s+/g, ''));
      } else {
        this.addMessage(`${this.traduccion[this.idioma].recordar}`, false);
        this.showButtonsPrivacity();
      }
    } else {
      const responseMessage = {
        content: `${optionValue.label}`,
        sentByUser: true,
        timestamp: `${new Date().getHours()}:${new Date().getMinutes()}`
      };
      this.messages.push(responseMessage);
      this.currentMessage = responseMessage;
    }

    //Guardamos la hora del ultimo mensaje y pasado 3 min mandamos mensaje.
    this.lastMessageUser = new Date().getTime();

    if (this.idleTimeoutId) {
      clearTimeout(this.idleTimeoutId);
    }

    this.idleTimeoutId = setTimeout(() => {
      const currentTime = new Date().getTime();
      const idleTime = currentTime - this.lastMessageUser;

      if (idleTime > 3 * 60 * 1000) {
        const idleMessage = {
          content: `${this.traduccion[this.idioma].inactivo}`,
          sentByUser: false,
          timestamp: `${new Date().getHours()}:${new Date().getMinutes()}`
        };
        this.messages.push(idleMessage);
        this.scrollToBottom();
      }
    }, 3 * 60 * 1000);
  }

  /* Mensajes de respuesta */
  addResponse(contenido) {
    const responses = {
      saludo: [
        {
          keywords: ['hola', 'saludos', 'buenatarde', 'bienvenid', 'holi', 'ola'],
          response: '',
          type: 'saludo',
          priority: 2
        }
      ],
      soporte: [
        {
          keywords: ['ayuda', 'soporte', 'problema', 'ayud', 'auxilio', 'apoyo', 'socorr', 'cooperacion', 'falla', 'error'],
          response: 'Por favor, contáctanos a través del correo soportesie@soft-net.com.pe',
          type: 'soporte',
          priority: 2
        }
      ],
      certificados: [
        {
          keywords: ['certificado', 'ayudacertificado', 'errorcertificado', 'certificiado', 'certificido'],
          response: 'Por favor, contáctanos a través del correo certificados@soft-net.com.pe',
          type: 'certificados',
          priority: 1
        }
      ],
      menu: [
        {
          keywords: ['menu', 'menú', 'opciones', 'opcion'],
          response: '',
          type: 'menu',
          priority: 1
        }
      ],
      r1: [
        {
          keywords: ['comoestas?', 'comtencuntras'],
          response: 'Gracias por preguntar, me encuentro bien y estoy aquí para ayudarte.',
          type: 'r1',
          priority: 1
        }
      ],

    };

    const invertedIndex = {};

    Object.keys(responses).forEach(key => {
      responses[key].forEach(response => {
        response.keywords.forEach(keyword => {
          if (invertedIndex[keyword]) {
            invertedIndex[keyword].push(response);
          } else {
            invertedIndex[keyword] = [response];
          }
        });
      });
    });

    const palabrasClave = [];
    Object.keys(invertedIndex).forEach(keyword => {
      if (contenido.toLowerCase().includes(keyword)) {
        palabrasClave.push(keyword);
      }
    });

    let responsesToDisplay = [];
    palabrasClave.forEach(palabra => {
      const responsesForKeyword = invertedIndex[palabra];
      if (responsesForKeyword) {
        responsesToDisplay = responsesToDisplay.concat(responsesForKeyword);
      }
    });

    if (responsesToDisplay.length > 0) {
      // Ordenar las respuestas por prioridad
      responsesToDisplay.sort((a, b) => a.priority - b.priority);
      // Mostrar solo la respuesta con la mayor prioridad
      if (responsesToDisplay[0].type == 'menu') {
        this.showOptions(1)
      } else if (responsesToDisplay[0].type == 'saludo') {
        this.showOptions(4)
      } else {
        this.addMessage(responsesToDisplay[0].response, false);
      }
    } else {
      this.showOptions(5)
    }
  }

  /** Agrega mensaje de bot  1seg de tiempo de respuesta*/
  addMessage(message, back) {
    const userMessage = {
      content: message,
      sentByUser: false,
      timestamp: `${new Date().getHours()}:${new Date().getMinutes()}`
    };
    this.messages.push(userMessage);

    if (back) {
      this.showOptions(10);
    }
    this.scrollToBottom();

  }

  /**Llama a addUserMessage para mostrar el valor del input que ingresa el usuario*/
  enviarMensaje() {
    if (!this.inputValue) {
      return
    } else {
      for (let opcion of this.context[0]) {
        if (this.inputValue == opcion.label.charAt(0)) {
          this.inputValue = '';
          this.selectOption(opcion);
          break;
        }
      }
      if (this.inputValue) {
        this.addUserMessage(null);
      }
      this.inputValue = '';
    }
  }

  /** Mostrar opciones con botones. */
  showOptions(opcion: number) {

    this.scrollToBottom();
    const optionsData = {
      1: {
        content: `${this.traduccion[this.idioma].menu}`,
        options: [
          { label: `${this.traduccion[this.idioma].op1}`, value: 'op1' }, { label: `${this.traduccion[this.idioma].op2}`, value: 'op2' },
          { label: `${this.traduccion[this.idioma].op3}`, value: 'op3' },
        ],
        menu: true,
      },
      2: {
        content: `${this.traduccion[this.idioma].selecciona}`,
        options: [
          { label: `${this.traduccion[this.idioma].cert01}`, value: 'c1' }, { label: `${this.traduccion[this.idioma].cert02}`, value: 'c2' },
          { label: `${this.traduccion[this.idioma].cert03}`, value: 'c3' }, { label: `${this.traduccion[this.idioma].cert04}`, value: 'c4' },
          { label: `${this.traduccion[this.idioma].cert05}`, value: 'c5' },
        ],
        menu: true,
      },
      3: {
        content: `${this.traduccion[this.idioma].selecciona}`,
        options: [
          { label: `${this.traduccion[this.idioma].submn01}`, value: 'sm1' }, { label: `${this.traduccion[this.idioma].submn02}`, value: 'sm2' },
          { label: `${this.traduccion[this.idioma].submn03}`, value: 'sm3' }, { label: `${this.traduccion[this.idioma].submn04}`, value: 'sm4' },
          { label: `${this.traduccion[this.idioma].submn05}`, value: 'sm5' }, { label: `${this.traduccion[this.idioma].submn06}`, value: 'sm6' },
          { label: `${this.traduccion[this.idioma].submn07}`, value: 'sm7' }
        ],
        menu: true,
      },
      4: {
        content: `${this.traduccion[this.idioma].hola}`,
        options: [
          { label: `${this.traduccion[this.idioma].predeterminado}`, value: 'home' }
        ],
      },
      5: {
        content: `${this.traduccion[this.idioma].mensaje}`,
        options: [
          { label: `${this.traduccion[this.idioma].predeterminado}`, value: 'home' }
        ],
      },
      6: {
        content: `${this.traduccion[this.idioma].selecciona}`,
        options: [
          { label: `${this.traduccion[this.idioma].usu01}`, value: 'u1' }, { label: `${this.traduccion[this.idioma].usu02}`, value: 'u2' },
          { label: `${this.traduccion[this.idioma].usu03}`, value: 'u3' }, { label: `${this.traduccion[this.idioma].usu04}`, value: 'u4' },
          { label: `${this.traduccion[this.idioma].usu05}`, value: 'u5' }
        ],
        menu: true,
      },
      7: {
        content: `${this.traduccion[this.idioma].selecciona}`,
        options: [
          { label: `${this.traduccion[this.idioma].doc01}`, value: 'd1' }, { label: `${this.traduccion[this.idioma].doc02}`, value: 'd2' },
          { label: `${this.traduccion[this.idioma].doc03}`, value: 'd3' }
        ],
        menu: true,
      },
      8: {
        content: `${this.traduccion[this.idioma].selecciona}`,
        options: [
          { label: `${this.traduccion[this.idioma].firm01}`, value: 'f1' }, { label: `${this.traduccion[this.idioma].firm02}`, value: 'f2' },
          { label: `${this.traduccion[this.idioma].firm03}`, value: 'f3' }
        ],
        menu: true,
      },
      9: {
        content: `${this.traduccion[this.idioma].comunicate}`,
        options: [
          { label: `${this.traduccion[this.idioma].comu01}`, value: 'ct1' }, { label: `${this.traduccion[this.idioma].comu02}`, value: 'ct2' },
          { label: `${this.traduccion[this.idioma].comu03}`, value: 'ct3' }, { label: `${this.traduccion[this.idioma].comu04}`, value: 'ct4' },
          { label: `${this.traduccion[this.idioma].comu05}`, value: 'ct5' }
        ],
        menu: true,
      },
      10: {
        options: [
          { label: `${this.traduccion[this.idioma].regresar}`, value: 'back' }
        ],
      },
      11: {
        content: `${this.traduccion[this.idioma].selecciona}`,
        options: [
          { label: `${this.traduccion[this.idioma].pro01}`, value: 'p1' }, { label: `${this.traduccion[this.idioma].pro02}`, value: 'p2' },
          { label: `${this.traduccion[this.idioma].pro03}`, value: 'p3' }
        ],
        menu: true,
      },
    }
    const option = optionsData[opcion];

    this.optionsMessage = {
      content: option.content,
      sentByUser: false,
      timestamp: `${new Date().getHours()}:${new Date().getMinutes()}`,
      options: option.options,
      menu: option.menu || false
    };

    //se pushea para obtener el contexto para seleccionar opciones mediante el input
    if (this.optionsMessage.options.length > 1) {
      this.context = [];
      this.context.push(this.optionsMessage.options);
    }
    this.messages.push(this.optionsMessage);
    this.showOption = true;
    this.currentMessage = this.optionsMessage;
  }

  /** Si selecciona opcion redirecciona otro mensaje 
   */
  selectOption(optionValue: any) {

    this.scrollToBottom();
    this.addUserMessage(optionValue);

    const optionMap = new Map([
      ['op1', () => this.showOptions(2)],
      ['op2', () => this.showOptions(3)],
      ['op3', () => {
        this.addMessage(`${this.traduccion[this.idioma].somos}`, false);
        this.addMessage(`${this.traduccion[this.idioma].visita}`, true);
      }],

      ['s', () => {
        this.policy = true;
        this.showOptions(1);
      }],
      ['n', () => {
        this.addMessage(`${this.traduccion[this.idioma].recordar}`, false);
        this.showButtonsPrivacity();
      }],

      ['c1', () => this.addMessage(`${this.traduccion[this.idioma].c1}`, true)],
      ['c2', () => {
        this.addMessage(`${this.traduccion[this.idioma].c2}`, false)
        this.addMessage(`${this.traduccion[this.idioma].c22}`, true)
      }],
      ['c3', () => this.addMessage(`${this.traduccion[this.idioma].c3}`, true)],
      ['c4', () => this.addMessage(`${this.traduccion[this.idioma].c4}`, true)],
      ['c5', () => this.showOptions(1)],

      ['sm1', () => this.showOptions(6)],
      ['sm2', () => this.showOptions(7)],
      ['sm3', () => this.showOptions(11)],
      ['sm4', () => this.showOptions(8)],
      ['sm5', () => this.showOptions(9)],
      ['sm6', () => this.addMessage(`${this.traduccion[this.idioma].sm5}`, true)],
      ['sm7', () => this.showOptions(1)],

      ['u1', () => this.addMessage(`${this.traduccion[this.idioma].u1}`, true)],
      ['u2', () => this.addMessage(`${this.traduccion[this.idioma].u2}`, true)],
      ['u3', () => this.addMessage(`${this.traduccion[this.idioma].u3}`, true)],
      ['u4', () => this.addMessage(`${this.traduccion[this.idioma].u4}`, true)],
      ['u5', () => this.showOptions(3)],

      ['d1', () => this.addMessage(`${this.traduccion[this.idioma].d1}`, true)],
      ['d2', () => this.addMessage(`${this.traduccion[this.idioma].d2}`, true)],
      ['d3', () => this.showOptions(3)],

      ['p1', () => this.addMessage(`${this.traduccion[this.idioma].p1}`, true)],
      ['p2', () => this.addMessage(`${this.traduccion[this.idioma].p2}`, true)],
      ['p3', () => this.showOptions(3)],

      ['f1', () => this.addMessage(`${this.traduccion[this.idioma].f1}`, true)],
      ['f2', () => this.addMessage(`${this.traduccion[this.idioma].f2}`, true)],
      ['f3', () => this.showOptions(3)],

      ['ct1', () => this.addMessage(`${this.traduccion[this.idioma].ct1}`, true)],
      ['ct2', () => this.addMessage(`${this.traduccion[this.idioma].ct2}`, true)],
      ['ct3', () => this.addMessage(`${this.traduccion[this.idioma].ct3}`, true)],
      ['ct4', () => this.addMessage(`${this.traduccion[this.idioma].ct4}`, true)],
      ['ct5', () => this.showOptions(3)],

      ['home', () => this.showOptions(1)],
      ['back', () => this.goBack(this.context[0][0].value)],

    ]);

    if (optionMap.has(optionValue.value)) {
      optionMap.get(optionValue.value)();
    } else {
      this.showOptions(5);
    }
  }

  /**añadir funcionalidad de regresar despues de un mensaje */
  goBack(context: string) {
    const optionMap = new Map([
      ['op1', () => this.showOptions(1)],
      ['c1', () => this.showOptions(2)],
      ['sm1', () => this.showOptions(3)],
      ['u1', () => this.showOptions(6)],
      ['d1', () => this.showOptions(7)],
      ['f1', () => this.showOptions(8)],
      ['ct1', () => this.showOptions(9)],
      ['p1', () => this.showOptions(11)],
    ]);

    if (optionMap.has(context)) {
      optionMap.get(context)();
    }
  }
}

