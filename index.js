const { default: makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('session');
  const { version } = await fetchLatestBaileysVersion();
  const sock = makeWASocket({
    version,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: true,
    auth: state,
    browser: ['Bot WA', 'Chrome', '1.0']
  });

  const nomorLu = '639650830430';

  if (!sock.authState.creds.registered) {
    const code = await sock.requestPairingCode(nomorLu);
    console.log('KODE PAIRING LU: ' + code);
    console.log('Masukin kode ini di WA > Perangkat Tertaut > Tautkan dengan nomor telepon');
  }

  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', (u) => {
    if (u.connection === 'open') console.log('BOT UDAH NYAMBUNG KE WA!');
  });

  sock.ev.on('messages.upsert', async (m) => {
    const msg = m.messages[0];
    if (!msg.message || msg.key.fromMe) return;
    const teks = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
    if (teks.toLowerCase().includes('halo')) {
      await sock.sendMessage(msg.key.remoteJid, { text: 'Halo juga bos! Bot udah jalan nih.' });
    }
  });
}
start();