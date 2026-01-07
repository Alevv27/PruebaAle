export const general_patterns = {
    general: {
        dni: /^([0-9]{8})$/gm,
        ruc: /^((?!(10))[0-9]{11})$/gm,
    },
}

export const patterns = {
    validacion_pdf: {
        dni: general_patterns.general.dni,
        
    },
    crear_grupo: {
        ruc: general_patterns.general.ruc,
        dni: general_patterns.general.dni,
        
    }
}