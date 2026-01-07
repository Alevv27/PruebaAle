export const environment = {
  configuration:{
    url:"https://ulima.pegasus.com.pe/",
    security:{
      tokenUserName:"ieapp",
      tokenPassName:"ieS0fTN3t2019",
      tokenName:"access_token"
    }
  },
  api:{
   url: "https://ulima.pegasus.com.pe/ulima-api/",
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
  production: true,
  qa: false,
  msal: {
    enabled: false,    
    clientId: "f520d0e2-aa9a-4895-a159-755eea17570a",
    authority: "https://login.microsoftonline.com/49158df8-04df-4db2-a1ae-ee3949ca3984"
  },
  captcha: {
    key: '6Lf5Z2QrAAAAALm-bUiTK3UjXIoETSdltwnkiOJg'
  },
  sesionExpiration: {
    time: 10,
  },
  translate :{
    enabled: true,
  },
};
