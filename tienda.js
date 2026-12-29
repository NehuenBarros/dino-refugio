// Tienda de banners y marcos. Para agregar uno, añade una línea a CATALOGO.
// [id, tipo, nombre, categoría, precio, estilo, adorno]
const CATALOGO = [
  ['b-selva','banner','Selva','Base',20,'background:linear-gradient(135deg,#14532d,#4ade80)','🌿'],
  ['b-laguna','banner','Laguna','Base',20,'background:linear-gradient(135deg,#0c4a6e,#38bdf8)','💧'],
  ['b-volcan','banner','Volcán','Producido',45,'background:radial-gradient(circle at 50% 120%,#fde047,#ea580c 35%,#450a0a 75%)','🌋 🦖'],
  ['b-fosil','banner','Excavación','Producido',45,'background:repeating-linear-gradient(170deg,#a16207 0 12px,#854d0e 12px 24px,#713f12 24px 30px)','🦴 🦕 🦴'],
  ['b-meteoro','banner','Lluvia de meteoros','Exclusivo',60,'background:radial-gradient(2px 2px at 20% 30%,#fff,#0000),radial-gradient(2px 2px at 70% 60%,#fff,#0000),linear-gradient(120deg,#020617,#4c1d95,#be185d,#020617);background-size:60px 60px,90px 90px,300% 100%;animation:fluye 6s linear infinite alternate','☄️ 🦖 ☄️'],
  ['b-aurora','banner','Aurora jurásica','Exclusivo',60,'background:linear-gradient(100deg,#042f2e,#2dd4bf,#a855f7,#22c55e,#042f2e);background-size:300% 100%;animation:fluye 5s ease-in-out infinite alternate','✨ 🦕 ✨'],
  ['m-hoja','marco','Hoja','Normal',10,'border:6px solid #4ade80',''],
  ['m-piedra','marco','Piedra','Normal',10,'border:6px ridge #a8a29e',''],
  ['m-ambar','marco','Ámbar','Especial',25,'border:7px solid #f59e0b;box-shadow:0 0 14px #fbbf24,inset 0 0 8px #92400e',''],
  ['m-hueso','marco','Hueso','Especial',25,'border:7px dashed #fff3d6;box-shadow:0 0 0 3px #78350f','🦴'],
  ['m-lava','marco','Lava viva','Épico',45,'border:7px solid #f97316;animation:late-lava 1.2s infinite alternate','🔥'],
  ['m-rey','marco','Rey T-Rex','Épico',45,'border:8px double #fde047;animation:late-oro 1.8s infinite alternate','👑']
];
document.head.insertAdjacentHTML('beforeend', `<style>
@keyframes fluye{to{background-position:30px 30px,45px 45px,100% 0}}
@keyframes late-lava{to{box-shadow:0 0 22px 6px #ef4444}}
@keyframes late-oro{to{box-shadow:0 0 24px 6px #facc15}}
.tarjeta{position:relative;height:110px;border-radius:16px;display:flex;align-items:center;gap:16px;padding:0 18px;background:#0006;overflow:hidden;font-size:1.2rem;text-shadow:0 2px 4px #000}
.tarjeta>.adorno{margin-left:auto;font-size:1.5rem;white-space:nowrap}
.avatar{position:relative;flex:none;width:68px;height:68px;border-radius:50%;background:#1d4a40;display:grid;place-items:center;font-size:2rem;border:3px solid #fff5}
.avatar sup{position:absolute;top:-14px;right:-8px;font-size:1.3rem}
#tienda{position:fixed;inset:0;z-index:100;background:#000d;overflow-y:auto;padding:20px 12px}
.rejilla{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px;max-width:900px;margin:14px auto}
.item{background:#173a33;border-radius:20px;padding:10px}
.item button{width:100%;margin-top:10px}
</style>`);
document.body.insertAdjacentHTML('beforeend', '<div id="tienda" hidden></div>');
document.getElementById('perfil').insertAdjacentHTML('beforebegin', '<div id="mi-tarjeta" style="max-width:420px;margin:0 auto 12px" hidden></div>');
const botonTienda = document.querySelector('#perfil button[disabled]');
botonTienda.disabled = false;
botonTienda.textContent = '🛒 Tienda';

let datos = {}, tipo = 'banner', fin = null;
const item = id => CATALOGO.find(x => x[0] === id);
function tarjeta(banner, marco, nombre) {
    const b = item(banner), m = item(marco);
    return `<div class="tarjeta" style="${b?.[5] || ''}"><div class="avatar" style="${m?.[5] || ''}">🦖<sup>${m?.[6] || ''}</sup></div><strong>${nombre}</strong><span class="adorno">${b?.[6] || ''}</span></div>`;
}
function pintarTienda() {
    const yo = localStorage.getItem(KEY) || '';
    $('mi-tarjeta').innerHTML = tarjeta(datos.banner, datos.marco, yo);
    const saldo = datos.monedas || 0, tengo = datos.inventario || [];
    $('tienda').innerHTML = `<div style="max-width:900px;margin:auto">
        <button onclick="$('tienda').hidden=true">✕ Cerrar</button> <strong>${MONEDA(30)} ${saldo}</strong>
        <h2>Tienda</h2>
        <button class="tab ${tipo === 'banner' ? 'activa' : ''}" onclick="tipo='banner';pintarTienda()">Banners</button>
        <button class="tab ${tipo === 'marco' ? 'activa' : ''}" onclick="tipo='marco';pintarTienda()">Marcos</button></div>
        <div class="rejilla">${CATALOGO.filter(x => x[1] === tipo).map(([id, t, nombre, cat, precio]) => {
            const mio = tengo.includes(id), puesto = datos[t] === id;
            const texto = puesto ? 'Quitar' : mio ? 'Usar' : `Comprar · ${precio} ${MONEDA(20)}`;
            return `<div class="item">${tarjeta(t === 'banner' ? id : datos.banner, t === 'marco' ? id : datos.marco, yo)}
                <p>${nombre} · ${cat}</p><button onclick="elegir('${id}')" ${!mio && saldo < precio ? 'disabled' : ''}>${texto}</button></div>`;
        }).join('')}</div>`;
}
// Compra, pone o quita. La transacción evita cobrar dos veces o quedar en negativo
async function elegir(id) {
    const [, t, nombre, , precio] = item(id);
    if (!(datos.inventario || []).includes(id) && !confirm(`¿Comprar ${nombre} por ${precio} monedas?`)) return;
    try {
        await db.runTransaction(async tx => {
            const ref = cuenta(localStorage.getItem(KEY)), d = (await tx.get(ref)).data();
            const tengo = d.inventario || [];
            if (tengo.includes(id)) return tx.update(ref, { [t]: d[t] === id ? '' : id });
            if ((d.monedas || 0) < precio) throw new Error('No te alcanzan las monedas.');
            tx.update(ref, { monedas: d.monedas - precio, inventario: [...tengo, id], [t]: id });
        });
    } catch (e) { alert(e.message); }
}
botonTienda.onclick = () => { pintarTienda(); $('tienda').hidden = false; };

const mostrarBase = mostrar;
mostrar = function () {
    mostrarBase();
    if (fin) fin();
    fin = null;
    const u = localStorage.getItem(KEY);
    $('mi-tarjeta').hidden = !u;
    $('tienda').hidden = true;
    datos = {};
    if (u) fin = cuenta(u).onSnapshot(doc => { datos = doc.data() || {}; pintarTienda(); });
};
if (db) mostrar();
