// Dati finti e funzioni condivise tra il sito e il pannello di gestione.
var Shoga = (function () {
    var servizi = [
        { id: 'manicure', nome: 'Manicure classica', testo: 'Limatura, cuticole e smalto a scelta.', prezzo: 25, durata: 45 },
        { id: 'gel', nome: 'Ricostruzione gel', testo: 'Allungamento e forma su misura, tenuta di tre settimane.', prezzo: 55, durata: 90 },
        { id: 'pedicure', nome: 'Pedicure spa', testo: 'Pediluvio, scrub, massaggio e smalto.', prezzo: 45, durata: 60 }
    ];
    var nailArt = { nome: 'nail art', prezzo: 10, durata: 15 };

    // 0 = domenica; un giorno assente è chiuso
    var orari = { 1: [540, 1080], 2: [540, 1080], 4: [540, 1080], 5: [540, 1140], 6: [540, 900] };

    var feste = ['1/1', '6/1', '25/12', '26/12'];

    // i prossimi cinque giorni di apertura, da domani
    function giorni() {
        var lista = [], d = new Date();
        d.setHours(12, 0, 0, 0);
        while (lista.length < 5) {
            d.setDate(d.getDate() + 1);
            if (orari[d.getDay()] && feste.indexOf(d.getDate() + '/' + (d.getMonth() + 1)) < 0) lista.push(new Date(d));
        }
        return lista;
    }

    // giorno = posizione nella lista di giorni()
    var demo = [
        { nome: 'Marta Rossi', servizio: 'pedicure', giorno: 0, inizio: 570, stato: 'confermata' },
        { nome: 'Giulia Bianchi', servizio: 'gel', giorno: 0, inizio: 690, stato: 'attesa' },
        { nome: 'Sara Conti', servizio: 'manicure', giorno: 1, inizio: 630, stato: 'attesa' },
        { nome: 'Anna Greco', servizio: 'gel', giorno: 1, inizio: 720, arte: true, stato: 'confermata' },
        { nome: 'Elena Ferrari', servizio: 'gel', giorno: 2, inizio: 540, arte: true, stato: 'attesa' },
        { nome: 'Chiara Neri', servizio: 'manicure', giorno: 3, inizio: 660, stato: 'confermata' },
        { nome: 'Lucia Moretti', servizio: 'pedicure', giorno: 3, inizio: 780, stato: 'confermata' },
        { nome: 'Paola Riva', servizio: 'gel', giorno: 4, inizio: 600, stato: 'confermata' }
    ];

    // la richiesta inviata dal sito resta solo in questa scheda del browser
    var CHIAVE = 'shoganails-demo';
    function leggi() {
        try {
            return JSON.parse(sessionStorage.getItem(CHIAVE) || '[]').map(function (r) {
                r.giorno = giorni().findIndex(function (g) { return g.toDateString() === r.data; });
                return r;
            }).filter(function (r) { return r.giorno >= 0 && servizio(r.servizio); });
        } catch (e) { return []; }
    }
    function salva(r) {
        try {
            var tutte = JSON.parse(sessionStorage.getItem(CHIAVE) || '[]');
            tutte.push(r);
            sessionStorage.setItem(CHIAVE, JSON.stringify(tutte));
            return true;
        } catch (e) { return false; }
    }

    function servizio(id) { return servizi.find(function (s) { return s.id === id; }); }
    function durata(p) { return servizio(p.servizio).durata + (p.arte ? nailArt.durata : 0); }
    function prezzo(p) { return servizio(p.servizio).prezzo + (p.arte ? nailArt.prezzo : 0); }
    function etichetta(p) { return servizio(p.servizio).nome + (p.arte ? ' + ' + nailArt.nome : ''); }
    function ora(m) { return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
    function data(d, lungo) {
        return d.toLocaleDateString('it-IT', lungo ? { weekday: 'long', day: 'numeric', month: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' });
    }
    function appuntamenti() { return demo.concat(leggi()).map(function (p) { return Object.assign({}, p); }); }

    // ogni mezz'ora: libera solo se il trattamento ci sta per intero
    function fasce(giorno, minuti) {
        var o = orari[giorni()[giorno].getDay()], lista = [];
        var presi = appuntamenti().filter(function (p) { return p.giorno === giorno; });
        for (var t = o[0]; t + minuti <= o[1]; t += 30) {
            lista.push({ inizio: t, libera: !presi.some(function (p) { return t < p.inizio + durata(p) && p.inizio < t + minuti; }) });
        }
        return lista;
    }

    /* Unghie disegnate in SVG: il colore arriva dalla variabile CSS --smalto */
    var n = 0;
    var FORMA = 'M50 4C73 4 90 54 90 106V148C90 176 72 186 50 186S10 176 10 148V106C10 54 27 4 50 4Z';
    function fiore(x, y, r, petali, centro) {
        var s = '';
        for (var i = 0; i < 5; i++) s += '<ellipse cx="' + x + '" cy="' + (y - r) + '" rx="' + r * .62 + '" ry="' + r + '" fill="' + petali + '" transform="rotate(' + i * 72 + ' ' + x + ' ' + y + ')"/>';
        return s + '<circle cx="' + x + '" cy="' + y + '" r="' + r * .42 + '" fill="' + centro + '"/>';
    }
    function caso(i) { var v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); }
    var disegni = {
        lucido: function () { return ''; },
        french: function () { return '<path d="M0 0H100V200H0Z" fill="#f4d3cd"/><path d="M0 0H100V84Q50 34 0 84Z" fill="var(--smalto)"/>'; },
        luna: function () { return '<circle cx="50" cy="190" r="42" fill="#f6dcd6"/><path d="M8 190A42 42 0 0 1 92 190" fill="none" stroke="#d9a94e" stroke-width="2.5"/>'; },
        gatto: function (id) {
            return '<linearGradient id="g' + id + '" x1="0" y1="0" x2="1" y2=".55"><stop offset=".22" stop-color="#1b0711" stop-opacity=".6"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset=".78" stop-color="#1b0711" stop-opacity=".6"/></linearGradient><path d="M0 0H100V200H0Z" fill="url(#g' + id + ')"/>';
        },
        marmo: function () {
            return '<path d="M0 0H100V200H0Z" fill="#fbf1ee"/><path d="M-5 60C30 40 40 92 70 70S95 30 110 44V-10H-5Z" fill="var(--smalto)" opacity=".85"/><path d="M-5 150C25 120 52 168 110 118V200H-5Z" fill="var(--smalto)" opacity=".28"/><path d="M-5 60C30 40 40 92 70 70S95 30 110 44M-5 150C25 120 52 168 110 118M62 74C54 100 66 116 58 142" fill="none" stroke="#d9a94e" stroke-width="2"/>';
        },
        fiori: function () { return fiore(62, 58, 13, '#fff', '#e9b44c') + fiore(33, 108, 15, '#fff', '#e9b44c') + fiore(68, 148, 11, '#fff', '#e9b44c'); },
        brillanti: function () {
            var s = '<path d="M0 0H100V200H0Z" fill="#f4d3cd"/>';
            for (var i = 0; i < 150; i++) {
                var y = Math.pow(caso(i), 1.7) * 150, x = (caso(i + 500) * 100).toFixed(1);
                s += '<circle cx="' + x + '" cy="' + y.toFixed(1) + '" r="' + (1.4 + i % 4 * .8) + '" fill="' + (i % 3 ? 'var(--smalto)' : '#e2b65c') + '"/>';
            }
            return s;
        },
        linee: function () { return '<path d="M-5 40C40 60 20 110 105 96M-5 52C40 72 20 122 105 108M-5 64C40 84 20 134 105 120" fill="none" stroke="#fff" stroke-width="2.4"/>'; }
    };
    function unghia(disegno, colore) {
        var id = 'u' + (++n);
        return '<svg class="unghia" viewBox="0 0 100 190" aria-hidden="true"' + (colore ? ' style="--smalto:' + colore + '"' : '') + '>' +
            '<defs><clipPath id="c' + id + '"><path d="' + FORMA + '"/></clipPath>' +
            '<linearGradient id="o' + id + '"><stop stop-color="#2b0f1b" stop-opacity=".34"/><stop offset=".28" stop-color="#2b0f1b" stop-opacity="0"/><stop offset=".72" stop-color="#2b0f1b" stop-opacity="0"/><stop offset="1" stop-color="#2b0f1b" stop-opacity=".4"/></linearGradient>' +
            '<linearGradient id="l' + id + '" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
            '<g clip-path="url(#c' + id + ')"><path d="M0 0H100V200H0Z" fill="var(--smalto)"/>' + disegni[disegno](id) +
            '<path d="M0 0H100V200H0Z" fill="url(#o' + id + ')"/>' +
            '<path d="M36 26C25 48 20 80 20 118C20 126 27 126 28 118C29 84 34 56 43 32C46 24 40 19 36 26Z" fill="url(#l' + id + ')"/></g></svg>';
    }

    return { servizi: servizi, nailArt: nailArt, orari: orari, giorni: giorni, servizio: servizio, durata: durata, prezzo: prezzo, etichetta: etichetta, ora: ora, data: data, appuntamenti: appuntamenti, fasce: fasce, salva: salva, unghia: unghia };
})();
