// Demo statica per il portfolio: nessuna chiamata di rete, solo dati finti e stato locale.
function el(id) { return document.getElementById(id); }
function crea(tag, classe, testo) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (testo !== undefined) e.textContent = testo;
    return e;
}
var giorni = Shoga.giorni(), appuntamenti = Shoga.appuntamenti(), timer;

function avvisa(testo) {
    el('avviso').textContent = testo;
    el('avviso').classList.add('visibile');
    clearTimeout(timer);
    timer = setTimeout(function () { el('avviso').classList.remove('visibile'); }, 4500);
}

document.querySelectorAll('.voce').forEach(function (voce) {
    voce.addEventListener('click', function () {
        document.querySelectorAll('.voce').forEach(function (v) {
            if (v === voce) v.setAttribute('aria-current', 'page'); else v.removeAttribute('aria-current');
            el('tab-' + v.dataset.tab).hidden = v !== voce;
        });
    });
});

function disegnaRichieste() {
    var lista = el('lista-richieste');
    // prima quella appena inviata dal sito, poi in ordine di data
    var attesa = appuntamenti.filter(function (p) { return p.stato === 'attesa'; }).sort(function (a, b) {
        return (b.nuova ? 1 : 0) - (a.nuova ? 1 : 0) || a.giorno - b.giorno || a.inizio - b.inizio;
    });
    el('conta').textContent = attesa.length || '';
    lista.replaceChildren();
    if (!attesa.length) {
        lista.append(crea('p', 'vuoto', 'Hai risposto a tutte. Le nuove richieste dal sito compaiono qui.'));
        return;
    }
    attesa.forEach(function (p) {
        var riga = crea('article', 'richiesta' + (p.nuova ? ' nuova' : ''));
        var quando = crea('div', 'quando');
        quando.append(crea('strong', '', Shoga.ora(p.inizio)), crea('span', '', Shoga.data(giorni[p.giorno])));
        var info = crea('div', 'info');
        var nome = crea('h2', '', p.nome);
        if (p.nuova) nome.append(crea('span', 'tag', 'Dal sito, adesso'));
        info.append(nome, crea('p', '', Shoga.etichetta(p) + ', ' + Shoga.durata(p) + ' min, ' + Shoga.prezzo(p) + ' CHF'));
        var azioni = crea('div', 'azioni');
        [['Rifiuta', 'secondario'], ['Conferma', 'bottone']].forEach(function (a) {
            var b = crea('button', a[1], a[0]);
            b.setAttribute('aria-label', a[0] + ' ' + p.nome);
            b.addEventListener('click', function () {
                if (a[0] === 'Conferma') {
                    p.stato = 'confermata';
                    avvisa('Appuntamento di ' + p.nome + ' confermato e messo in calendario.');
                } else {
                    appuntamenti.splice(appuntamenti.indexOf(p), 1);
                    avvisa('Richiesta di ' + p.nome + ' rifiutata: l\'orario torna libero.');
                }
                disegnaRichieste();
                disegnaCalendario();
            });
            azioni.append(b);
        });
        riga.append(quando, info, azioni);
        lista.append(riga);
    });
}

function disegnaCalendario() {
    var cal = el('calendario'), ore = crea('div', 'ore');
    for (var h = 9; h <= 19; h++) {
        var o = crea('span', '', h + ':00');
        o.style.setProperty('--da', (h - 9) * 60);
        ore.append(o);
    }
    cal.replaceChildren(ore);
    giorni.forEach(function (g, i) {
        var colonna = crea('div', 'giorno'), corpo = crea('div', 'corpo');
        colonna.append(crea('h2', '', Shoga.data(g)), corpo);
        appuntamenti.filter(function (p) { return p.giorno === i; }).sort(function (a, b) { return a.inizio - b.inizio; }).forEach(function (p) {
            var b = crea('div', 'evento' + (p.stato === 'attesa' ? ' attesa' : '') + (Shoga.durata(p) < 75 ? ' corto' : ''));
            b.style.setProperty('--da', p.inizio - 540);
            b.style.setProperty('--per', Shoga.durata(p));
            b.append(crea('strong', '', p.nome), crea('span', '', Shoga.ora(p.inizio) + ', ' + Shoga.etichetta(p)));
            corpo.append(b);
        });
        if (!corpo.children.length) corpo.append(crea('p', 'libero', 'Giornata libera'));
        cal.append(colonna);
    });
}
disegnaRichieste();
disegnaCalendario();

/* Orari */
el('righe-orari').innerHTML = ['Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato', 'Domenica'].map(function (g, i) {
    var o = Shoga.orari[(i + 1) % 7], spento = o ? '' : ' disabled';
    return '<div class="riga-orario"><label class="apri"><input type="checkbox"' + (o ? ' checked' : '') + '> ' + g + '</label>' +
        '<input type="time" aria-label="' + g + ', apertura" value="' + Shoga.ora(o ? o[0] : 540) + '"' + spento + '><span>alle</span>' +
        '<input type="time" aria-label="' + g + ', chiusura" value="' + Shoga.ora(o ? o[1] : 1080) + '"' + spento + '></div>';
}).join('');
el('righe-orari').addEventListener('change', function (e) {
    if (e.target.type !== 'checkbox') return;
    e.target.closest('.riga-orario').querySelectorAll('[type="time"]').forEach(function (t) { t.disabled = !e.target.checked; });
});
el('form-orari').addEventListener('submit', function (e) {
    e.preventDefault();
    avvisa('Orari salvati. Nella versione completa il sito si aggiorna subito.');
});

/* Foto */
var foto = [['marmo', '#a8b5c4', '#e9e4e6'], ['gatto', '#0f6673', '#c4dcdd'], ['fiori', '#e8553d', '#f8d5cb'], ['french', '#b3173f', '#f0c9d3']];
var altre = [['brillanti', '#5b2a6e', '#ddcbe4'], ['linee', '#d38a1c', '#f5e2bd'], ['luna', '#cf7d90', '#f3dfe5'], ['lucido', '#8a1538', '#f0c9d3']];
var aggiunte = 0;
function disegnaFoto() {
    el('griglia-foto').replaceChildren();
    foto.forEach(function (f, i) {
        var item = crea('div', 'scatto');
        item.style.setProperty('--fondo', f[2]);
        item.innerHTML = Shoga.unghia(f[0], f[1]) + Shoga.unghia(f[0], f[1]) + Shoga.unghia('lucido', f[1]);
        var togli = crea('button', 'secondario', 'Togli');
        togli.setAttribute('aria-label', 'Togli la foto ' + (i + 1));
        togli.addEventListener('click', function () { foto.splice(i, 1); disegnaFoto(); });
        item.append(togli);
        el('griglia-foto').append(item);
    });
}
disegnaFoto();
el('aggiungi-foto').addEventListener('click', function () {
    foto.push(altre[aggiunte++ % altre.length]);
    disegnaFoto();
});
