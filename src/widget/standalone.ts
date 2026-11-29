// Titik masuk berkas sematan bitsi.js: <script src="bitsi.js" defer></script>
import { claimBitsi, mountBitsi } from './embed'

claimBitsi() // klaim sejak skrip dievaluasi

function boot() { mountBitsi() }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot)
else boot()
