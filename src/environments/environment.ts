export const environment = {
  configuration:{
     url:"http://localhost:4200/",
     security:{
      tokenUserName:"ieapp",
      tokenPassName:"ieS0fTN3t2019",
      tokenName:"access_token"
    }
  },
  api:{
    url:"http://localhost:8090/",
    rutas:{
      empresa:{
        init:"empresa",
      },
      usuario:{
        init:"usuario",
      },
      notificacion:{
        init:"notificacion",
        empresaAsociada:"listarEmpresaAsociada",
      },
      reporte:{
        init:"reporte",
      },
      login:{
        validar:"login/validar",
        obtenerUsuario: "login/obtenerUsuarioURL",
        init:"oauth/token",
      },
      usuarioempresa:{
        init:"usuarioEmpresa",
      },
      usuariocliente:{
        init:"usuarioCliente",
      },
      dataEntry:{
        init:"dataEntry",
      },     
      cliente:{
        init:"cliente",
      },
      menu:{
        init:"menu",
      },
      portalfirma:{
        init:"portalFirmas",
        enviarDocumento:"enviarDocumento"
      },
      file:{
        init:"file",
      },
      certificado:{
        init:"certificado",
      },
      parametro:{
        init:"parametro",
      },
      recuperar: {
        init:"recuperar"
      },
      auth:{
        login:"oauth/token",
        prelogin: "pre/login",
        preloginPorCorreo: "pre/loginPorCorreo",
      },
      operaciones: {
        url: "operaciones/",
        crearGrupo: "crearGrupo"
      },
      validarDocumento: {
        init: "validarDocumento"
      },
      firmaDocumentoIntegrante: {
        init: "firmaDocumentoIntegrante"
      },
      firmaUnlogged: {
        init: "firmaUnlogged"
      },   
      configuracionfu: {
        init: "configuracionFirmaUsuario",
      },
      configuraciones: {
        init: "configuraciones",         
      },
      configuracionesDetalle: {
        init: "configuraciones/detalle" 
      },
      usuarioComentario:{
        init: "usuarioComentario"
      },
      firmaLogged:{
        init:"firmaLogged"
      }
    }
  },
  production: false,
  qa: false,
  msal: {
    enabled: true,
    clientId: "40d32e82-c4b0-442a-ab52-a7a9d4e28a11",
    authority: "https://login.microsoftonline.com/1d9b371a-0721-4d4b-97b7-2e3d3b4acd86"
  }, 
  captcha: {
    key: '6Lef4VwqAAAAAOmHSB-UsUCAJSvYlpCtvkzp16NN'
  },
  sesionExpiration: {
    time: 9999,
  },
  translate :{
    enabled: true,
  },
};
