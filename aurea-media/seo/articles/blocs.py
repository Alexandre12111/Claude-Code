"""Petits assembleurs de blocs Gutenberg au format des articles d'aurea-media.fr."""
import html as _h


def intro(t):
    return f'<!-- wp:paragraph {{"className":"intro"}} -->\n<p class="intro">{t}</p>\n<!-- /wp:paragraph -->'


def p(t):
    return f'<!-- wp:paragraph -->\n<p>{t}</p>\n<!-- /wp:paragraph -->'


def h2(t):
    return f'<!-- wp:heading -->\n<h2 class="wp-block-heading">{t}</h2>\n<!-- /wp:heading -->'


def h3(t):
    return f'<!-- wp:heading {{"level":3}} -->\n<h3 class="wp-block-heading">{t}</h3>\n<!-- /wp:heading -->'


def en_bref(titre, *paras):
    corps = "\n\n".join(p(x) for x in paras)
    return ('<!-- wp:group {"className":"en-bref","layout":{"type":"constrained"}} -->\n'
            '<div class="wp-block-group en-bref"><!-- wp:heading {"className":"en-bref-titre"} -->\n'
            f'<h2 class="wp-block-heading en-bref-titre">{titre}</h2>\n<!-- /wp:heading -->\n\n{corps}</div>\n<!-- /wp:group -->')


def liste(items, ordonnee=False):
    tag = "ol" if ordonnee else "ul"
    attr = ' {"ordered":true}' if ordonnee else ""
    li = "".join(f'<!-- wp:list-item -->\n<li>{x}</li>\n<!-- /wp:list-item -->' for x in items)
    return f'<!-- wp:list{attr} -->\n<{tag}>{li}</{tag}>\n<!-- /wp:list -->'


def tableau(entetes, lignes, legende):
    th = "".join(f"<th>{x}</th>" for x in entetes)
    tr = "".join("<tr>" + "".join(f"<td>{c}</td>" for c in l) + "</tr>" for l in lignes)
    return ('<!-- wp:table {"className":"tableau"} -->\n'
            f'<figure class="wp-block-table tableau"><table><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table>'
            f'<figcaption class="wp-element-caption">{legende}</figcaption></figure>\n<!-- /wp:table -->')


def faq(q, r):
    return ('<!-- wp:details {"className":"faq-bloc"} -->\n'
            f'<details class="wp-block-details faq-bloc"><summary>{q}</summary><!-- wp:paragraph -->\n<p>{r}</p>\n'
            '<!-- /wp:paragraph --></details>\n<!-- /wp:details -->')


def appel(accroche, texte, bouton="Parler de notre projet"):
    return ('<!-- wp:group {"className":"appel-bloc","layout":{"type":"flex","flexWrap":"wrap","justifyContent":"space-between"}} -->\n'
            f'<div class="wp-block-group appel-bloc"><!-- wp:paragraph -->\n<p><strong>{accroche}</strong><br>{texte}</p>\n<!-- /wp:paragraph -->\n\n'
            '<!-- wp:buttons -->\n<div class="wp-block-buttons"><!-- wp:button -->\n'
            f'<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="https://aurea-media.fr/contact/">{bouton}</a></div>\n'
            '<!-- /wp:button --></div>\n<!-- /wp:buttons --></div>\n<!-- /wp:group -->')


def sources(liens):
    return h3("Sources et liens utiles") + "\n\n" + liste(
        [f'<a href="{u}" target="_blank" rel="noopener">{t}</a>' for t, u in liens])


def assembler(*blocs):
    return "\n\n".join(blocs)


def lien(url, texte):
    return f'<a href="https://aurea-media.fr{url}">{texte}</a>'
