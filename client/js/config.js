// config.js
// Central place for frontend configuration.
// Since the Express server serves this "client" folder as static files AND
// exposes the API on the same origin (see server/app.js), we can safely
// build the API base URL from window.location.origin. This means the
// frontend keeps working no matter what host/port the server runs on.

const API_BASE_URL = `${window.location.origin}/api`;
