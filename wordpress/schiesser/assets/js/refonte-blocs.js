/**
 * Blocs du design 1.0 dans l'éditeur de pages : accroche, photo et texte, grille de photos,
 * grande photo, aperçu de l'histoire, Instagram ; lien ajouté à la grande photo légendée.
 * Même principe que les autres blocs (assets/js/blocs-maquette.js) : on écrit directement
 * dans la page, un clic sur une photo ouvre la médiathèque, les réglages sont à droite.
 */
(function (wp) {
  'use strict';
  var M = window.SchiesserMQ;
  if (!M) return;
  var el = M.el, Fragment = M.Fragment, be = M.be, c = M.c, T = M.T, R = M.R, I = M.I, P = M.P;

  function fondPanneau(props, avecAncre) {
    var a = props.attributes, set = props.setAttributes;
    return el(c.PanelBody, { title: 'Section', initialOpen: true },
      el(c.SelectControl, { label: 'Fond', value: M.FONDS.hasOwnProperty(a.fond) ? a.fond : 'papier', options: M.OPTIONS_FONDS, onChange: M.maj(set, 'fond'),
        help: 'Jamais deux fois le même fond à la suite : alternez papier, crème et chocolat.' }),
      avecAncre === false ? null : el(c.TextControl, { label: 'Ancre (lien direct #…)', value: a.ancre || '', onChange: M.maj(set, 'ancre') }));
  }
  function lienPanneau(props, cleTexte, cleUrl, titre) {
    var a = props.attributes, set = props.setAttributes;
    return el(c.PanelBody, { title: titre || 'Lien', initialOpen: true },
      el(c.TextControl, { label: 'Texte du lien', value: a[cleTexte] || '', onChange: M.maj(set, cleTexte) }),
      M.champLien(props, cleUrl, 'Adresse du lien', 'Une page du site, #ancre, mailto: ou tel:'));
  }
  function classeFond(a) { return M.FONDS[a.fond] || ''; }

  /* Accroche centrée */
  M.enregistrer('accroche', function (props) {
    var bp = be.useBlockProps({ className: 'sec accroche sch-ed ' + classeFond(props.attributes) });
    return el(Fragment, null,
      el(be.InspectorControls, null, fondPanneau(props), lienPanneau(props, 'lienTexte', 'lienUrl')),
      el('section', bp, el('div', { className: 'wrap' },
        T(props, 'surtitre', 'p', 'lbl', 'Petit titre'),
        I(props, 'texte', 'p', 'grand', 'Grande phrase (un mot en italique prend la couleur d’accent)'),
        props.attributes.lienTexte ? el('span', { className: 'lien' }, props.attributes.lienTexte) : null,
        el('span', { className: 'ornement', 'aria-hidden': true }))));
  });

  /* Photo et texte */
  M.enregistrer('duo', function (props) {
    var a = props.attributes, set = props.setAttributes;
    var bp = be.useBlockProps({ className: 'sec duo sch-ed ' + (a.inverse ? 'duo--inverse ' : '') + (a.format === 'paysage' ? 'duo--paysage ' : '') + classeFond(a) });
    return el(Fragment, null,
      M.barrePhoto(props, 'image'),
      el(be.InspectorControls, null,
        fondPanneau(props),
        el(c.PanelBody, { title: 'Disposition', initialOpen: true },
          el(c.ToggleControl, { label: 'Photo à droite', checked: !!a.inverse, onChange: M.maj(set, 'inverse') }),
          el(c.SelectControl, { label: 'Format de la photo', value: a.format || 'portrait', options: [{ label: 'Verticale', value: 'portrait' }, { label: 'Horizontale', value: 'paysage' }], onChange: M.maj(set, 'format') })),
        lienPanneau(props, 'lienTexte', 'lienUrl'),
        M.panneauPhoto(props, 'image')),
      el('section', bp, el('div', { className: 'duo-grille' },
        el('figure', { className: 'duo-ph' }, M.photo(props, 'image', ''), T(props, 'legende', 'figcaption', '', 'Légende (facultatif)')),
        el('div', { className: 'duo-tx' },
          T(props, 'surtitre', 'p', 'lbl', 'Petit titre'),
          I(props, 'titre', 'h2', '', 'Titre'),
          T(props, 'sous', 'p', 'sous', 'Phrase d’accroche en italique (facultatif)'),
          R(props, 'texte', 'div', 'duo-texte', 'Texte'),
          a.lienTexte ? el('span', { className: 'lien' }, a.lienTexte) : null))));
  });

  /* Grille de photos */
  M.enregistrer('cases', function (props) {
    var a = props.attributes, set = props.setAttributes;
    var bp = be.useBlockProps({ className: 'sec cases sch-ed ' + classeFond(a) });
    return el(Fragment, null,
      el(be.InspectorControls, null, fondPanneau(props),
        el(c.PanelBody, { title: 'Grille', initialOpen: true },
          el(c.SelectControl, { label: 'Colonnes sur ordinateur', value: a.colonnes || '4', options: [{ label: '2', value: '2' }, { label: '3', value: '3' }, { label: '4', value: '4' }], onChange: M.maj(set, 'colonnes') }))),
      el('section', bp, el('div', { className: 'wrap' },
        el('div', { className: 'entete' }, T(props, 'surtitre', 'p', 'lbl', 'Petit titre'), I(props, 'titre', 'h2', '', 'Titre'), T(props, 'note', 'p', 'entete-note', 'Texte (facultatif)')),
        M.Liste('cases-grille cases--' + (a.colonnes || '4'), 'schiesser/case', [['schiesser/case'], ['schiesser/case'], ['schiesser/case'], ['schiesser/case']]))));
  }, true);

  M.enregistrer('case', function (props) {
    var bp = be.useBlockProps({ className: 'case' });
    return el(Fragment, null,
      M.barrePhoto(props, 'image'),
      el(be.InspectorControls, null, el(c.PanelBody, { title: 'Lien', initialOpen: true },
        M.champLien(props, 'lienUrl', 'La case mène vers…', 'Facultatif : une page du site.'),
        el(c.TextControl, { label: 'Texte du lien (facultatif)', value: props.attributes.lienTexte || '', onChange: M.maj(props.setAttributes, 'lienTexte') })), M.panneauPhoto(props, 'image')),
      el('div', bp,
        el('div', { className: 'case-im' }, M.photo(props, 'image', '')),
        el('div', { className: 'case-leg' }, T(props, 'titre', 'h3', '', 'Titre'), el('span', { className: 'case-no', 'aria-hidden': true })),
        T(props, 'texte', 'p', '', 'Texte court')));
  });

  /* Grande photo pleine largeur */
  M.enregistrer('pause', function (props) {
    var bp = be.useBlockProps({ className: 'pause sch-ed' });
    return el(Fragment, null,
      M.barrePhoto(props, 'image'),
      el(be.InspectorControls, null, M.panneauPhoto(props, 'image')),
      el('figure', bp, M.photo(props, 'image', ''), T(props, 'legende', 'figcaption', '', 'Légende (facultatif)')));
  });

  /* Notre histoire (aperçu) */
  M.enregistrer('histoire', function (props) {
    var a = props.attributes, set = props.setAttributes;
    var bp = be.useBlockProps({ className: 'sec histoire sch-ed ' + classeFond(a) });
    return el(Fragment, null,
      M.barrePhoto(props, 'image'),
      el(be.InspectorControls, null, fondPanneau(props),
        el(c.PanelBody, { title: 'Grande année en fond', initialOpen: false }, el(c.TextControl, { label: 'Année', value: a.annee || '', onChange: M.maj(set, 'annee') })),
        lienPanneau(props, 'lienTexte', 'lienUrl'), M.panneauPhoto(props, 'image')),
      el('section', bp,
        a.annee ? el('span', { className: 'fond-annee', 'aria-hidden': true }, a.annee) : null,
        el('div', { className: 'wrap' },
          el('div', { className: 'entete' }, T(props, 'surtitre', 'p', 'lbl', 'Petit titre'), I(props, 'titre', 'h2', '', 'Titre'), T(props, 'note', 'p', 'entete-note', 'Texte')),
          el('figure', { className: 'large' }, M.photo(props, 'image', '')),
          M.Liste('frise-ligne', 'schiesser/jalon', [['schiesser/jalon'], ['schiesser/jalon'], ['schiesser/jalon']]),
          a.lienTexte ? el('span', { className: 'lien' }, a.lienTexte) : null)));
  }, true);

  M.enregistrer('jalon', function (props) {
    var bp = be.useBlockProps({ className: 'jalon' });
    return el('div', bp, P(props, 'annee', 'b', '', 'Année'), T(props, 'texte', 'span', '', 'Une phrase'));
  });

  /* Instagram */
  M.enregistrer('instagram', function (props) {
    var a = props.attributes, set = props.setAttributes;
    var bp = be.useBlockProps({ className: 'insta sch-ed' });
    var cles = ['i1', 'i2', 'i3', 'i4', 'i5', 'i6'];
    return el(Fragment, null,
      el(be.InspectorControls, null, el(c.PanelBody, { title: 'Compte Instagram', initialOpen: true },
        M.champLien(props, 'lien', 'Adresse du compte', 'Vide : celle des Réglages maison.')),
        // comme les autres blocs : chaque photo se remplace, se recadre et reçoit son texte alternatif à droite
        cles.map(function (k, i) { return el(Fragment, { key: k }, M.panneauPhoto(props, k, 'Photo ' + (i + 1))); })),
      el('section', bp,
        T(props, 'surtitre', 'p', 'lbl', '@compte'),
        I(props, 'titre', 'h2', '', 'Titre'),
        el('p', { className: 'sch-ed-titre-zone' }, 'Cliquez sur une photo pour la remplacer (ou « Photo 1 » à « Photo 6 » à droite, onglet Bloc)'),
        el('div', { className: 'rang' }, cles.map(function (k, i) {
          return el('span', { key: k, className: 'sch-ed-case-photo' }, M.photo(props, k, ''),
            el(be.MediaUploadCheck, null, el(be.MediaUpload, { onSelect: function (m) { var o = {}; o[k + 'Id'] = m.id; o[k + 'Url'] = (m.sizes && m.sizes.large ? m.sizes.large.url : m.url); o[k + 'Alt'] = m.alt || ''; props.setAttributes(o); }, allowedTypes: ['image'], value: a[k + 'Id'],
              render: function (o) { return el('button', { type: 'button', className: 'sch-ed-changer', onClick: o.open }, 'Changer la photo ' + (i + 1)); } })));
        }))));
  });

  /* Lien et côté de la carte posée sur la grande photo légendée (bloc existant) */
  wp.hooks.addFilter('editor.BlockEdit', 'schiesser/devanture-lien', function (BlockEdit) {
    return function (props) {
      if (props.name !== 'schiesser/devanture' && props.name !== 'schiesser/adresse') return el(BlockEdit, props);
      var a = props.attributes, set = props.setAttributes;
      var extra = props.name === 'schiesser/devanture'
        ? el(c.PanelBody, { title: 'Lien et position du texte', initialOpen: false },
          el(c.TextControl, { label: 'Texte du lien', value: a.lienTexte || '', onChange: M.maj(set, 'lienTexte') }),
          M.champLien(props, 'lienUrl', 'Adresse du lien'),
          el(c.SelectControl, { label: 'Encadré de texte', value: a.cote || 'gauche', options: [{ label: 'À gauche', value: 'gauche' }, { label: 'À droite', value: 'droite' }], onChange: M.maj(set, 'cote') }))
        : el(Fragment, null, M.panneauPhoto(props, 'image', 'Photo sous la carte (facultatif)'),
          el(c.PanelBody, { title: 'Légende de la photo', initialOpen: false }, el(c.TextControl, { label: 'Légende', value: a.legende || '', onChange: M.maj(set, 'legende') })));
      var apercu = null;
      if (props.name === 'schiesser/adresse') {
        apercu = el('div', { className: 'sch-ed-sous-photo' },
          el('p', { className: 'sch-ed-titre-zone' }, 'Photo sous la carte' + (a.imageUrl ? ' : cliquez dessus pour la remplacer' : ' (facultatif)')),
          a.imageUrl ? el('figure', { className: 'visit-ph' }, M.photo(props, 'image', ''), T(props, 'legende', 'figcaption', '', 'Légende (facultatif)')) : M.photo(props, 'image', ''),
          a.imageUrl ? el(c.Button, { variant: 'secondary', isDestructive: true, className: 'sch-ed-retirer', onClick: function () { set({ imageId: 0, imageUrl: '', imageAlt: '', legende: '' }); } }, 'Retirer la photo') : null);
      }
      return el(Fragment, null, el(BlockEdit, props), apercu, el(be.InspectorControls, null, extra));
    };
  });
  /* Même rendu que le site : la classe « refonte » du site est posée sur la page de l'éditeur (cadre de l'éditeur). */
  function marquerEditeur() {
    var cadre = document.querySelector('iframe[name="editor-canvas"]');
    var doc = cadre && cadre.contentDocument;
    var cible = doc && doc.body ? doc.body : document.querySelector('.editor-styles-wrapper');
    if (cible && !cible.classList.contains('refonte')) cible.classList.add('refonte', 'a-photo');
  }
  setInterval(marquerEditeur, 800);

  /* Petit titre au-dessus du titre de chaque section, et présentation en grille (montée, moments) */
  wp.hooks.addFilter('editor.BlockEdit', 'schiesser/surtitre-section', function (BlockEdit) {
    return function (props) {
      var type = wp.blocks.getBlockType(props.name);
      if (!type || props.name.indexOf('schiesser/') !== 0 || !type.attributes || !type.attributes.surtitreSection) return el(BlockEdit, props);
      var a = props.attributes, set = props.setAttributes;
      var grille = props.name === 'schiesser/ascension' || props.name === 'schiesser/moments';
      return el(Fragment, null, el(BlockEdit, props), el(be.InspectorControls, null,
        el(c.PanelBody, { title: 'Petit titre de la section', initialOpen: false },
          el(c.TextControl, { label: 'Petit titre (au-dessus du titre)', value: a.surtitreSection || '', onChange: M.maj(set, 'surtitreSection'), help: 'En petites capitales dorées. Vide : pas de petit titre.' }),
          grille ? el(c.TextControl, { label: 'Titre (présentation en grille)', value: a.titre || '', onChange: M.maj(set, 'titre') }) : null,
          grille ? el(c.SelectControl, { label: 'Présentation', value: a.affichage || 'anime', options: [{ label: 'Photos en grille (design 1.0)', value: 'grille' }, { label: 'Animée (d’origine)', value: 'anime' }], onChange: M.maj(set, 'affichage') }) : null)));
    };
  });
})(window.wp);
