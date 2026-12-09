/* Design 1.0 : en-tête sur la photo, menu plein écran, flèche de l'accueil, questions qui s'ouvrent en douceur. */
(function () {
  'use strict';
  var reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ease = 'cubic-bezier(.22,.61,.36,1)';

  /* En-tête : transparent sur la grande photo, ivoire ensuite */
  var tete = document.querySelector('.site-header.tete');
  var photo = document.body.classList.contains('a-photo') ? document.querySelector('.site-main .hero') : null;
  function defile() {
    if (!tete) return;
    var limite = photo ? Math.max(40, photo.offsetTop + photo.offsetHeight - tete.offsetHeight - 10) : 8;
    tete.classList.toggle('colle', window.scrollY > limite);
  }
  window.addEventListener('scroll', defile, { passive: true });
  window.addEventListener('resize', defile);
  defile();

  /* Menu plein écran */
  var menu = document.getElementById('menu-plein');
  var bouton = document.querySelector('.menu-btn');
  var fermer = menu ? menu.querySelector('.menu-fermer') : null;
  function ouvrir(o) {
    if (!menu) return;
    menu.classList.toggle('ouvert', o);
    document.documentElement.classList.toggle('menu-ouvert', o);
    bouton.setAttribute('aria-expanded', o ? 'true' : 'false');
    (o ? fermer : bouton).focus();
  }
  if (menu && bouton) {
    bouton.addEventListener('click', function () { ouvrir(true); });
    fermer.addEventListener('click', function () { ouvrir(false); });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { ouvrir(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('ouvert')) ouvrir(false);
      if (e.key === 'Tab' && menu.classList.contains('ouvert')) { // le focus reste dans le menu
        var f = menu.querySelectorAll('a,button'), premier = f[0], dernier = f[f.length - 1];
        if (e.shiftKey && document.activeElement === premier) { e.preventDefault(); dernier.focus(); }
        else if (!e.shiftKey && document.activeElement === dernier) { e.preventDefault(); premier.focus(); }
      }
    });
  }

  /* Photos des sections « Photo et texte » : léger zoom arrière à l'arrivée */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('.duo').forEach(function (d) { io.observe(d); });
  }

  /* Questions fréquentes : ouverture et fermeture en douceur, une seule ouverte à la fois */
  function animer(d, ouvrirLa) {
    var rep = d.querySelector('.ans');
    if (d._anim) { d._anim.cancel(); d._anim = null; }
    if (ouvrirLa) {
      d.open = true; d.classList.add('ouvert');
      if (reduit || !rep || !rep.animate) return;
      d._anim = rep.animate([{ height: '0px', opacity: 0, transform: 'translateY(-6px)' }, { height: rep.scrollHeight + 'px', opacity: 1, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.22,.61,.36,1)' });
      d._anim.onfinish = function () { d._anim = null; };
    } else {
      d.classList.remove('ouvert');
      if (reduit || !rep || !rep.animate) { d.open = false; return; }
      d._anim = rep.animate([{ height: rep.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 480, easing: 'cubic-bezier(.4,0,.2,1)' });
      d._anim.onfinish = function () { d.open = false; d._anim = null; };
    }
  }
  document.querySelectorAll('details.fq').forEach(function (d) {
    var s = d.querySelector('summary');
    if (!s) return;
    if (d.open) d.classList.add('ouvert');
    s.addEventListener('click', function (e) {
      e.preventDefault();
      var ouvre = !d.classList.contains('ouvert');
      if (ouvre) {
        var groupe = d.closest('.js-faq') || d.parentNode;
        groupe.querySelectorAll('details.fq.ouvert').forEach(function (x) { if (x !== d) animer(x, false); });
      }
      animer(d, ouvre);
    });
  });
})();
