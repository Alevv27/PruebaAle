export const environment = {
  configuration:{
    url:"https://ulima.soft-net.pe/",
    security:{
      tokenUserName:"ieapp",
      tokenPassName:"ieS0fTN3t2019",
      tokenName:"access_token"
    }
  },
  api:{
   url: "https://ulima.soft-net.pe/ulima-api/",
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
  qa: true,
  msal: {
    enabled: false,
    clientId: "96d32990-f227-4d29-ace8-9451aa752343",
    authority: "https://login.microsoftonline.com/1d9b371a-0721-4d4b-97b7-2e3d3b4acd86"
  },
  captcha: {
    key: '6LcAaGQrAAAAAEp-T_M1hRSL_g-KeODk_dPh4Wi0'
  },
  sesionExpiration: {
    time: 10,
  },
  translate :{
    enabled: true,
  },
};
