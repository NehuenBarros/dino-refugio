// Monedas Dino Refugio: moneda plateada y premios por victoria
const PREMIOS = { monopoly: 15, uno: 5 };
const MONEDA = (t = 26) => `<svg width="${t}" height="${t}" viewBox="0 0 100 100" style="vertical-align:middle" role="img" aria-label="monedas">
  <defs><linearGradient id="plata" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#aeb4bb"/><stop offset=".6" stop-color="#eef1f4"/><stop offset="1" stop-color="#6f767e"/></linearGradient></defs>
  <circle cx="50" cy="50" r="48" fill="url(#plata)" stroke="#59606a" stroke-width="3"/>
  <circle cx="50" cy="50" r="40" fill="none" stroke="#6b727b" stroke-width="2" stroke-dasharray="3 3"/>
  <path fill="#4d545d" d="M20 45Q24 22 48 24Q70 25 84 40L82 49L76 46L72 53L67 47L62 54L57 48L52 54L47 49Q42 55 44 61L75 62L70 71Q48 80 32 70Q20 60 20 45ZM36 34a7 7 0 1 0 .1 0ZM55 33l12 6-13 2Z" fill-rule="evenodd"/></svg>`;

// Lo ejecuta el navegador del ganador; la marca "premiado" evita cobrar dos veces
let premiando = false;
setInterval(async () => {
    const esMonopoly = typeof estadoActual !== 'undefined';
    const d = esMonopoly ? estadoActual : (typeof E !== 'undefined' ? E : null);
    const yo = localStorage.getItem('usuario_actual_sesion');
    if (premiando || !d || !d.ganador || d.ganador !== yo || d.premiado || d.jugadores.length < 2) return;
    if (d.estado !== (esMonopoly ? 'finalizada' : 'fin')) return;
    premiando = true;
    const juego = esMonopoly ? 'monopoly' : 'uno';
    const salaRef = db.collection('salas_' + juego).doc(esMonopoly ? salaActual : sala);
    const cuentaRef = db.collection('jugadores').doc(yo);
    try {
        let pagado = false;
        await db.runTransaction(async tx => {
            pagado = false;
            const partida = (await tx.get(salaRef)).data();
            const cuenta = await tx.get(cuentaRef);
            if (partida.premiado || partida.ganador !== yo || !cuenta.exists) return;
            tx.update(cuentaRef, { monedas: (cuenta.data().monedas || 0) + PREMIOS[juego] });
            tx.update(salaRef, { premiado: true });
            pagado = true;
        });
        if (pagado) {
            const aviso = document.createElement('div');
            aviso.innerHTML = `+${PREMIOS[juego]} ${MONEDA(34)}`;
            aviso.style.cssText = 'position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:300;background:#000d;color:#fff;padding:12px 22px;border-radius:99px;font:900 24px sans-serif';
            document.body.append(aviso);
            setTimeout(() => aviso.remove(), 5000);
        }
    } catch (e) { console.error('Premio:', e); }
    premiando = false;
}, 1500);
