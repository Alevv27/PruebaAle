import { Component, OnInit } from "@angular/core";
import { MatDialogRef } from "@angular/material/dialog";

@Component({
    selector: 'faq-component',
    templateUrl: './faq-dialog.component.html',
    styleUrls: ['./faq-dialog.component.css']
})
export class FAQDialogComponent implements OnInit {

    preguntas: any[]

    constructor(
        public matDialogRef: MatDialogRef<FAQDialogComponent>,
    ) {}

    ngOnInit() {
        this.preguntas = [
            {
                orden: 1,
                pregunta: "¿Qué es un Certificado Digital?",
                respuesta: ["Documento digital mediante el cual un tercero confiable (una Autoridad de Certificación tal como SOFT & NET SOLUTIONS, RENIEC, o AC CAMERFIRMA S.A.C) garantiza la vinculación entre la identidad de una persona natural o jurídica y su clave pública. Asimismo, permite la firma de documentos en un entorno digital."],
            },
            {
                orden: 2,
                pregunta: "¿Para qué sirve el Certificado Digital?",
                respuesta: [
                    "El Certificado Digital sirve para garantizar:",
                    "•	La autenticidad de las personas y entidades que intervienen en el intercambio de información.",
                    "•	Confidencialidad: que sólo el emisor y el receptor vean la información.",
                    "•	La integridad de la información intercambiada, asegurando que no se produce ninguna manipulación.",
                    "•	El no repudio, que garantiza al titular del certificado que nadie más que él puede generar una firma vinculada a su certificado y le imposibilita a negar su titularidad en los mensajes que haya firmado."
                ],
            },
            {
                orden: 3,
                pregunta: "¿Qué ventajas ofrece contar con un Certificado Digital?",
                respuesta: [
                    "•	Reducción de Costos: Eliminación del uso de papel, de gastos de envío y de espacio de almacenamiento de documentos.",
                    "•	Aumento de la Productividad: Una mayor agilidad y comodidad en los procesos de tramitación, sin necesidad de desplazamiento.",
                    "•	Procedimiento seguro: Garantiza la plena validez de los documentos y comunicaciones firmados digitalmente brinda el mismo valor legal que una firma manuscrita, riesgos en el traslado de documentos.",
                    "•	Niveles de satisfacción: Incremento del nivel de satisfacción de los usuarios gracias a la mejora en la disponibilidad y la gestión.",
                    "•	Creación de Valor: Permite crear nuevos servicios dentro de la organización. Define un nuevo canal de comunicación con los becarios y con otras organizaciones y el acceso a servicios avanzados.",
                    "•	Beneficios medioambientales Disminución de la impresión de papel y de tinta, tóner, etc.",
                ],
            },
            {
                orden: 4,
                pregunta: "¿Cuánto tiempo de vigencia tiene el Certificado Digital?",
                respuesta: [
                    "El certificado digital puede tener una validez de uno a tres años como máximo dependiendo de las necesidades del cliente."
                ],
            },
            {
                orden: 5,
                pregunta: "¿Cuántos documentos puedo firmar con el Certificado Digital?",
                respuesta: [
                    "La Cantidad de documentos a firmar es ilimitado, durante la vigencia del certificado."
                ],
            },
            {
                orden: 6,
                pregunta: "¿Por qué usar PEGASUS para firma Digital y no a través de cualquier plataforma?",
                respuesta: [
                    "PEGASUS cuenta con las acreditaciones exigidas por la normativa PERUANA para que la firmar digital cuente con valor legal.",
                    "La normativa indica que para que una firma digital cuente con valor legal y sea reconocida la Firma digital se debe generar a través de un software que cuente con la acreditación valida ante la autoridad competente INDECOPI"
                ],
            },
            {
                orden: 7,
                pregunta: "¿El Certificado Digital me sirve solo para emitir firmas con una sola empresa?",
                respuesta: [
                    "El Certificado Digital es para Persona Natural y Persona Jurídica, por lo que su uso no es restrictivo para solo ser usado con una entidad."
                ],
            },
            {
                orden: 8,
                pregunta: "¿Tiene validez para todo tipo de trámite Digital?",
                respuesta: [
                    "Los Documentos Firmados Digitalmente con Certificados Digitales válidos, generan la validez de los documentos y el no repudio de los mismos ante las entidades estatales y privadas. Esto siempre y cuando sea firmado con un software de firma digital acreditado por el INDECOPI."
                ],
            },
            {
                orden: 9,
                pregunta: "¿En PEGASUS puedo firmar en cualquier formato de documento?",
                respuesta: [
                    "PEGASUS solo permite firmar digitalmente documentos en formato PDF, documentos en otros formatos como Word, Excel, etc. La plataforma lo marcará como tipo de documento ANEXOS, que son documentos tipificados para no firmarse digitalmente."
                ],
            },
            {
                orden: 10,
                pregunta: "¿Cómo sé que es legal la firma?",
                respuesta: [
                    "Con solo un clic en la firma digital, y dirigiéndose a propiedades en la pestaña de detalles podrá acreditar que la firma es legal, ya que figuran los datos de la empresa. Y su estado de validez"
                ],
            },
            {
                orden: 11,
                pregunta: "¿Qué instituciones trabajan con certificados digitales?",
                respuesta: [
                    "Por ejemplo: SMV, SUNAT, FONAFE, PROMPERU, OSINERMING, MINISTERIO DE SALUD, PRONABEC, MINAGRI, INTERSEGUROS, entre otros"
                ],
            },
            {
                orden: 12,
                pregunta: "¿Cuánto tiempo dura la emisión de un Certificado Digital?",
                respuesta: [
                    "Aproximadamente 45 min."
                ],
            },
            {
                orden: 13,
                pregunta: "¿Qué pasa si se me olvida la contraseña?",
                respuesta: [
                    "Para ello se recomienda que la contraseña sea fácil de recordar, y en caso que no logre recuperarla, puede contactar a uno de los Asistentes ER para poder brindarle soporte en el restablecimiento de la contraseña, previa revalidación de su identidad."
                ],
            },
            {
                orden: 14,
                pregunta: "¿Los certificados digitales donde van almacenados",
                respuesta: [
                    "Todos los certificados digitales van almacenados en dispositivos criptográficos denominados Tokens que están homologados por INDECOPI."
                ],
            },
            {
                orden: 15,
                pregunta: "¿Qué hacer en caso de pérdida de mi certificado?",
                respuesta: [
                    "En caso que el usuario extravié su certificado debe solicitar la revocación  para evitar cualquier tipo de adulteración o uso indiscriminado de su firma."
                ],
            },
            {
                orden: 16,
                pregunta: "¿Si poseo dos cargos en la misma empresa puedo firmar solo con este certificado o puedo modificar mi firma?",
                respuesta: [
                    "En este caso es necesario que se genere otro certificado ya que tiene cargos distintos y las funciones y atribuciones son diferentes."
                ],
            },
            {
                orden: 17,
                pregunta: "¿Si no se tiene habilidad para el manejo de la plataforma, se puede autorizar a otra persona para que haga uso del Certificado Digital o es de manera personal?",
                respuesta: [
                    "Los certificados Digitales son Personales e intransferible, la responsabilidad por el uso que se le dé al certificado es únicamente del usuario"
                ],
            },
        ]
    }
    
}