// Demo statica per il portfolio: nessuna chiamata di rete.
function el(id) { return document.getElementById(id); }

/* Apertura: cinque unghie e il colore da provare */
el('mano').innerHTML = [['marmo', 15, -13], ['lucido', 4, -6], ['fiori', 0, 0], ['gatto', 4, 6], ['french', 15, 13]].map(function (d, i) {
    return '<div class="dito" style="--giu:' + d[1] + '%;--gira:' + d[2] + 'deg;--dopo:' + i * .08 + 's">' + Shoga.unghia(d[0]) + '</div>';
}).join('');

[['Ciliegia', '#b3173f'], ['Corallo', '#e8553d'], ['Prugna', '#5b2a6e'], ['Petrolio', '#0f6673'], ['Rosa antico', '#cf7d90']].forEach(function (c, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.title = c[0];
    b.setAttribute('aria-label', c[0]);
    b.setAttribute('aria-pressed', i === 0);
    b.style.setProperty('--colore', c[1]);
    b.addEventListener('click', function () {
        el('inizio').style.setProperty('--smalto', c[1]);
        el('smalti').querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    });
    el('smalti').appendChild(b);
});

/* Listino */
el('listino').innerHTML = Shoga.servizi.map(function (s) {
    return '<li><h3>' + s.nome + '</h3><p>' + s.testo + '</p><span class="costo">' + s.prezzo + ' CHF<small>' + s.durata + ' min</small></span>' +
        '<button type="button" data-servizio="' + s.id + '" aria-label="Prenota ' + s.nome + '">Prenota</button></li>';
}).join('') + '<li><h3>Nail art</h3><p>Fiori, marmo, french colorata. Si aggiunge a ogni trattamento.</p><span class="costo">+' + Shoga.nailArt.prezzo + ' CHF<small>' + Shoga.nailArt.durata + ' min</small></span></li>';

/* Idee */
el('set').innerHTML = [
    ['Marmo e oro', '#a8b5c4', '#e9e4e6', ['marmo', 'lucido', 'marmo', 'luna']],
    ['Occhio di gatto', '#0f6673', '#c4dcdd', ['gatto', 'gatto', 'brillanti', 'gatto']],
    ['Prato', '#e8553d', '#f8d5cb', ['fiori', 'lucido', 'fiori', 'french']],
    ['French ciliegia', '#b3173f', '#f0c9d3', ['french', 'french', 'luna', 'french']],
    ['Festa', '#5b2a6e', '#ddcbe4', ['brillanti', 'linee', 'brillanti', 'lucido']],
    ['Onde', '#d38a1c', '#f5e2bd', ['linee', 'lucido', 'french', 'linee']]
].map(function (s) {
    return '<figure><div class="set-unghie" style="--fondo:' + s[2] + '">' + s[3].map(function (d) { return Shoga.unghia(d, s[1]); }).join('') + '</div><figcaption>' + s[0] + '</figcaption></figure>';
}).join('');

/* Prenotazione */
var modulo = el('modulo'), giorni = Shoga.giorni();
function opzione(gruppo, valore, testo, attributi) {
    return '<label><input type="radio" name="' + gruppo + '" value="' + valore + '" required ' + (attributi || '') + '><span>' + testo + '</span></label>';
}
el('scelta-servizio').innerHTML = Shoga.servizi.map(function (s, i) { return opzione('servizio', s.id, s.nome, i ? '' : 'checked'); }).join('');
el('scelta-giorno').innerHTML = giorni.map(function (g, i) { return opzione('giorno', i, Shoga.data(g), i ? '' : 'checked'); }).join('');

function scelta() {
    var d = new FormData(modulo);
    return { servizio: d.get('servizio'), arte: el('arte').checked, giorno: Number(d.get('giorno')), inizio: d.get('ora') ? Number(d.get('ora')) : null };
}
function disegnaOre() {
    var s = scelta();
    el('scelta-ora').innerHTML = Shoga.fasce(s.giorno, Shoga.durata(s)).map(function (f) {
        return opzione('ora', f.inizio, Shoga.ora(f.inizio), f.libera ? (f.inizio === s.inizio ? 'checked' : '') : 'disabled aria-label="' + Shoga.ora(f.inizio) + ', occupato"');
    }).join('');
}
function riepiloga() {
    var s = scelta();
    el('riep-servizio').textContent = Shoga.etichetta(s);
    el('riep-quando').textContent = Shoga.data(giorni[s.giorno], true) + (s.inizio === null ? ', scegli un orario' : ' alle ' + Shoga.ora(s.inizio));
    el('riep-prezzo').textContent = Shoga.prezzo(s) + ' CHF, ' + Shoga.durata(s) + ' minuti';
}
modulo.addEventListener('change', function (e) {
    if (e.target.name !== 'ora') disegnaOre();
    riepiloga();
});
el('listino').addEventListener('click', function (e) {
    var id = e.target.dataset.servizio;
    if (!id) return;
    if (modulo.hidden) ricomincia();
    modulo.querySelector('[value="' + id + '"]').checked = true;
    disegnaOre();
    riepiloga();
    el('prenota').scrollIntoView();
});
modulo.addEventListener('submit', function (e) {
    e.preventDefault();
    var s = scelta();
    // il telefono non viene conservato
    Shoga.salva({ nome: el('nome').value.trim(), servizio: s.servizio, arte: s.arte, data: giorni[s.giorno].toDateString(), inizio: s.inizio, stato: 'attesa', nuova: true });
    el('fatto-testo').textContent = Shoga.etichetta(s) + ', ' + Shoga.data(giorni[s.giorno], true) + ' alle ' + Shoga.ora(s.inizio) + '.';
    modulo.hidden = true;
    el('fatto').hidden = false;
    el('fatto').focus();
});
function ricomincia() {
    modulo.reset();
    modulo.hidden = false;
    el('fatto').hidden = true;
    disegnaOre();
    riepiloga();
}
el('altra').addEventListener('click', ricomincia);
disegnaOre();
riepiloga();
