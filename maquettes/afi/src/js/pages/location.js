/* Location : le bouton d’une fiche de machine remplit la liste du formulaire */
document.querySelectorAll('[data-unit]').forEach(el => el.addEventListener('click', () => {
  const sel = document.getElementById('l-materiel');
  if (!sel) return;
  sel.value = el.dataset.unit;
  setTimeout(() => sel.focus({ preventScroll: true }), AFI.calme ? 0 : 750);
}));
