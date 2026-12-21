// Provisional: mientras no hay login, todas las peticiones son del usuario 1.
// Cuando hagamos la autenticación, este middleware leerá el usuario de la sesión
// y los controladores no tendrán que cambiar: siguen usando req.userId.
export function currentUser(req, res, next) {
  req.userId = 1;
  next();
}