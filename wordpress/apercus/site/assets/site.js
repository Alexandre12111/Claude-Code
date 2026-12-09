/* Confiserie Schiesser · comportements de la maquette */
(function(){
  var reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches, ease = 'cubic-bezier(.22,.61,.36,1)';

  // En-tête : transparent sur la photo, ivoire ensuite
  var tete = document.querySelector('.tete'), premier = document.querySelector('.ouverture,.hero');
  function defile(){ tete.classList.toggle('colle', !premier || window.scrollY > premier.offsetHeight - 90); }
  window.addEventListener('scroll', defile, {passive:true}); defile();

  // Barre de progression du hero (page Geschichte)
  var prog = document.querySelector('.hero .progression i');
  if (prog) window.addEventListener('scroll', function(){ var h = document.documentElement.scrollHeight - innerHeight; prog.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%'; }, {passive:true});

  // Menu plein écran
  var nav = document.getElementById('nav'), btn = document.querySelector('.menu-btn'), fermer = document.querySelector('.nav-fermer');
  function ouvrir(o){ nav.classList.toggle('ouvert', o); btn.setAttribute('aria-expanded', o); document.documentElement.style.overflow = o ? 'hidden' : ''; (o ? fermer : btn).focus(); }
  btn.addEventListener('click', function(){ ouvrir(true); });
  fermer.addEventListener('click', function(){ ouvrir(false); });
  nav.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){ ouvrir(false); }); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && nav.classList.contains('ouvert')) ouvrir(false); });

  // Apparition au défilement
  var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('vu'); io.unobserve(e.target); } }); }, {rootMargin:'0px 0px -10% 0px'});
  document.querySelectorAll('.rv,.duo').forEach(function(el){ io.observe(el); });

  // Heures d'ouverture (heure de Bâle, jours particuliers compris)
  var SPECIAUX = {'12-24':[7.5,16,'7.30–16'],'12-25':null,'12-26':null,'12-31':[7.5,16,'7.30–16'],'01-01':null};
  function jour(d){
    var p = new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Zurich',weekday:'short',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(d);
    var g = function(t){ return p.find(function(x){ return x.type === t; }).value; };
    var cle = g('month') + '-' + g('day'), wd = g('weekday');
    var h = (cle in SPECIAUX) ? SPECIAUX[cle] : (wd === 'Sun' ? [11.5,18,'11.30–18'] : [8,18,'8–18']);
    return {h:h, wd:wd, heure:+g('hour') + g('minute') / 60};
  }
  try {
    var now = new Date(), a = jour(now), demain = jour(new Date(now.getTime() + 864e5));
    var ouvert = a.h && a.heure >= a.h[0] && a.heure < a.h[1];
    var reste = ouvert ? (a.h[1] - a.heure) : 0, std = Math.floor(reste), min = Math.round((reste - std) * 60);
    var etat = ouvert ? 'Geöffnet' : 'Geschlossen';
    var detail = ouvert ? 'Schliesst in ' + (std ? std + ' Std. ' : '') + min + ' Min.' : (a.h && a.heure < a.h[0] ? 'Öffnet heute um ' + a.h[2].split('–')[0] + ' Uhr' : (demain.h ? 'Öffnet morgen um ' + demain.h[2].split('–')[0] + ' Uhr' : 'Morgen geschlossen'));
    document.querySelectorAll('.js-statut').forEach(function(s){ s.classList.toggle('ferme', !ouvert); s.innerHTML = '<i></i>' + (ouvert ? 'Heute geöffnet bis ' + a.h[2].split('–')[1] + ' Uhr' : 'Geschlossen · ' + detail.replace('Öffnet','öffnet')); });
    document.querySelectorAll('.js-etat').forEach(function(s){ s.textContent = etat; });
    document.querySelectorAll('.js-detail').forEach(function(s){ s.textContent = detail; });
    document.querySelectorAll('.js-auj').forEach(function(s){ s.textContent = a.h ? a.h[2] + ' Uhr' : 'Geschlossen'; });
    document.querySelectorAll('.js-demain').forEach(function(s){ s.textContent = 'Morgen · ' + (demain.h ? demain.h[2] + ' Uhr' : 'geschlossen'); });
    document.querySelectorAll('.js-statut-live').forEach(function(s){ s.classList.toggle('ferme', !ouvert); });
    var idx = a.wd === 'Sun' ? 1 : 0, lignes = document.querySelectorAll('.heures > div');
    if (lignes[idx]) lignes[idx].classList.add('auj');
  } catch(e) {}

  // Onglets génériques : [data-onglets] contient des boutons [data-cible]
  document.querySelectorAll('[data-onglets]').forEach(function(g){
    var boutons = g.querySelectorAll('button[data-cible]');
    boutons.forEach(function(b){ b.addEventListener('click', function(){
      boutons.forEach(function(x){ x.setAttribute('aria-selected', x === b); var c = document.getElementById(x.dataset.cible); if (c) c.classList.toggle('actif', x === b); });
    }); });
  });

  // Handwerk : l'étape au centre de l'écran choisit la photo
  var photos = document.querySelectorAll('.handwerk .pile img'), etapes = document.querySelectorAll('.handwerk .etape'), num = document.querySelector('.handwerk .legende b');
  if (etapes.length){
    var ie = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ var i = [].indexOf.call(etapes, e.target);
      etapes.forEach(function(s,k){ s.classList.toggle('actif', k === i); }); photos.forEach(function(p,k){ p.classList.toggle('actif', k === i); }); if (num) num.textContent = ['I','II','III','IV','V','VI'][i]; } }); }, {rootMargin:'-45% 0px -45% 0px'});
    etapes.forEach(function(s){ ie.observe(s); });
  }

  // Panneaux (Tea Room) : survol ou clic ouvre un panneau
  document.querySelectorAll('.panneaux .rang').forEach(function(r){
    var ps = r.querySelectorAll('.panneau');
    function choisir(p){ ps.forEach(function(x){ x.classList.toggle('actif', x === p); x.setAttribute('aria-expanded', x === p); }); }
    ps.forEach(function(p){ p.addEventListener('mouseenter', function(){ choisir(p); }); p.addEventListener('focus', function(){ choisir(p); }); p.addEventListener('click', function(){ choisir(p); }); });
  });

  // Fenêtres des private Anlässe
  document.querySelectorAll('[data-fenetre]').forEach(function(b){
    var d = document.getElementById(b.dataset.fenetre);
    b.addEventListener('click', function(){ d.showModal(); document.documentElement.style.overflow = 'hidden'; });
    d.addEventListener('close', function(){ document.documentElement.style.overflow = ''; });
    d.querySelector('.fermer').addEventListener('click', function(){ d.close(); });
    d.addEventListener('click', function(e){ if (e.target === d) d.close(); });
  });

  // Avant / après
  document.querySelectorAll('.vgl input').forEach(function(r){
    var v = r.closest('.vgl'); function maj(){ v.style.setProperty('--p', r.value + '%'); } r.addEventListener('input', maj); maj();
  });

  // FAQ : ouverture et fermeture en douceur
  document.querySelectorAll('.faq details').forEach(function(d){
    var s = d.querySelector('summary'), c = d.querySelector('.rep'), anim = null;
    s.addEventListener('click', function(e){
      e.preventDefault();
      if (anim){ anim.cancel(); anim = null; }
      if (!d.classList.contains('ouvert')){
        d.classList.add('ouvert'); d.open = true;
        if (reduit) return;
        anim = c.animate([{height:'0px',opacity:0},{height:c.scrollHeight + 'px',opacity:1}],{duration:520,easing:ease}); anim.onfinish = function(){ anim = null; };
      } else {
        d.classList.remove('ouvert');
        if (reduit){ d.open = false; return; }
        anim = c.animate([{height:c.offsetHeight + 'px',opacity:1},{height:'0px',opacity:0}],{duration:380,easing:ease}); anim.onfinish = function(){ d.open = false; anim = null; };
      }
    });
  });

  // Cartes (Leaflet, tuiles OpenStreetMap teintées)
  if (window.L) document.querySelectorAll('.carte[data-carte]').forEach(function(el){
    var m = L.map(el, {scrollWheelZoom:false, zoomControl:false}).setView([47.5584,7.5878], 17);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom:19, attribution:'© OpenStreetMap'}).addTo(m);
    L.circleMarker([47.5584,7.5878], {radius:7, color:'#F6F1E9', weight:2, fillColor:'#B8955A', fillOpacity:1}).addTo(m);
  });
})();
