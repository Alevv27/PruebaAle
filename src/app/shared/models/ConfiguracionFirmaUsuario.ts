export class ConfiguracionFirmaUsuario {
    id                  : number;
    codigo_documento    : number;
    codigo_usuario      : number;
    nombre_usuario      : number;
    nombre_documento    : string;
    ubicacion           : number;
    nombre_firma        : string;
    numero_firma        : number;
    dimension_alto      : number;
    dimension_ancho     : number;
    coordenada_x        : number;
	coordenada_y        : number;
    num_pagina          : number;
    coordenadas        : string;
    /**
     * 
     * @param codigoUsuario 
     * @param nombreUsuario 
     * @param nombreDocumento 
     */
    constructor(codigoUsuario: number,nombreUsuario: number,nombreDocumento:string){
        this.codigo_usuario = codigoUsuario;
        this.nombre_usuario = nombreUsuario;
        this.nombre_documento = nombreDocumento;
    }
    
}