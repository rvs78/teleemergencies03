// Configuració de l'aula. Canviar la contrasenya: echo -n NOVA | sha256sum
export const PASS_SHA256 = '6000d76c8885915b57c97b9841752193b454bfcbc15612210afbb435abed16aa'; // «tes1aa», la de Codi 3
export const EMAIL_RE = /^[^@\s]+@isvh\.cat$/i;
export const GROUP = 'TES 1AA';
export const STORE = 'tes-repas-torn112-v1';
export const PASS = 0.6;                         // encert mínim per superar un nivell
export const WEIGHTS = { stations: 0.7, incidents: 0.3 };
// Servei de transcripció de Codi 3 (Cloudflare Worker). Si no respon, s'usa el reconeixement del navegador; si tampoc n'hi ha, fitxes.
export const STT = 'https://codi3-stt.ruben-743.workers.dev';
export const CLASSROOM = 'https://classroom.google.com/';
export const AUTHOR = 'Rubén Vallejo';
