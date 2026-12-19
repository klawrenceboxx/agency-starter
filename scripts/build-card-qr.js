// QR fallback for the tap-to-share card. Run: node scripts/build-card-qr.js
// Writes public/card/qr.svg + qr.png (opens /card?via=qr so QR scans are counted apart from NFC taps).
const path = require('path')
const QRCode = require('qrcode')

const URL = 'https://boxxautomations.space/card?via=qr'
const out = path.join(__dirname, '..', 'public', 'card')
const opts = { errorCorrectionLevel: 'M', margin: 2, color: { dark: '#370857', light: '#ffffff' } }

;(async () => {
  await QRCode.toFile(path.join(out, 'qr.svg'), URL, { ...opts, type: 'svg' })
  await QRCode.toFile(path.join(out, 'qr.png'), URL, { ...opts, width: 1024 })
  console.log('Wrote public/card/qr.svg and qr.png for', URL)
})()
