// This must be required BEFORE express-session is used in app.js
function headerSessionKey(req, res, next) {
  const token = req.get("X-Session-Id");
  if (token) {
    // express-session uses req.sessionID internally
    req.sessionID = token;
    req.sessionTokenFromHeader = true;
  }
  next();
}

module.exports = { headerSessionKey };
