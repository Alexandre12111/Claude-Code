<?php
/**
 * Bloc Hero : rendu sur le site.
 *
 * @var array $attributes Valeurs saisies dans l'éditeur.
 */

defined( 'ABSPATH' ) || exit;

$a       = $attributes;
// Photo : l'adresse fait foi si elle a été changée à la main sans le numéro de la médiathèque.
$a['imageId'] = function_exists( 'schiesser_mq_image_id' ) ? schiesser_mq_image_id( $a, 'image' ) : (int) ( $a['imageId'] ?? 0 );
$hauteur = in_array( $a['hauteur'] ?? 'page', array( 'accueil', 'page', 'compacte' ), true ) ? $a['hauteur'] : 'page';
$accent  = in_array( $a['accent'] ?? 'creme', array( 'creme', 'menthe', 'blanc' ), true ) ? $a['accent'] : 'creme';
$styles  = array( 'creme' => 'btn btn-solid', 'vert' => 'btn btn-kir', 'contour' => 'btn btn-ghost' );

/* Texte alternatif : celui saisi dans le bloc, sinon celui de la médiathèque. */
$alt = trim( (string) ( $a['imageAlt'] ?? '' ) );
if ( '' === $alt && ! empty( $a['imageId'] ) ) {
	$alt = (string) get_post_meta( $a['imageId'], '_wp_attachment_image_alt', true );
}

$boutons = array();
foreach ( array( 1, 2 ) as $n ) {
	$texte = trim( wp_strip_all_tags( $a[ 'bouton' . $n . 'Texte' ] ?? '' ) );
	if ( '' === $texte ) {
		continue;
	}
	$style     = $a[ 'bouton' . $n . 'Style' ] ?? ( 1 === $n ? 'creme' : 'contour' );
	$lien      = $a[ 'bouton' . $n . 'Lien' ] ?: '#';
	$pdf       = '#karte-pdf' === $lien && function_exists( 'schiesser_url_carte_pdf' ); // lien spécial : le PDF de la carte du Tea Room
	$boutons[] = array(
		'texte'  => $texte,
		'lien'   => $pdf ? schiesser_url_carte_pdf() : $lien,
		'pdf'    => $pdf,
		'classe' => $styles[ $style ] ?? $styles['creme'],
		'fleche' => 1 === $n,
	);
}

$filtre  = in_array( $a['filtre'] ?? '', array( 'sepia-leger', 'sepia' ), true ) ? ' hero--' . $a['filtre'] : '';
$sombre  = function_exists( 'schiesser_mq_style_sombre' ) ? schiesser_mq_style_sombre( $a['sombre'] ?? 0 ) : '';
$classes = 'hero hero--' . $hauteur . ' hero--accent-' . $accent . $filtre;
?>
<?php if ( ! empty( $a['progression'] ) ) : ?><div class="prog" aria-hidden="true"></div><?php endif; ?>
<section <?php echo get_block_wrapper_attributes( array( 'class' => $classes ) ); ?>>
	<div class="hero-media">
		<?php
		if ( ! empty( $a['imageId'] ) && wp_attachment_is_image( $a['imageId'] ) ) {
			// Image responsive : le navigateur choisit la bonne taille (bien plus léger sur mobile).
			echo wp_get_attachment_image( $a['imageId'], 'full', false, array_filter( array(
				'alt'           => $alt,
				'sizes'         => '100vw',
				'loading'       => 'eager',
				'fetchpriority' => 'high',
				'decoding'      => 'async',
				'style'         => $sombre, // photo assombrie (réglage « Assombrir la photo »)
			) ) );
		} elseif ( ! empty( $a['imageUrl'] ) ) {
			echo '<img src="' . esc_url( $a['imageUrl'] ) . '" alt="' . esc_attr( $alt ) . '" fetchpriority="high"' . ( $sombre ? ' style="' . esc_attr( $sombre ) . '"' : '' ) . '>';
		}
		?>
	</div>
	<?php if ( 'accueil' === $hauteur ) : ?>
	<?php /* Accueil (design 1.0) : la photo, le logo au centre et une flèche. Le titre reste le H1 de la page, lu par Google et les lecteurs d'écran. */ ?>
	<div class="hero-copy hero-copy--logo">
		<h1 class="hero-logo"><span class="screen-reader-text"><?php echo esc_html( trim( preg_replace( '/\s+/', ' ', wp_strip_all_tags( preg_replace( '#<br\s*/?>#i', ' ', schiesser_t( (string) ( $a['titre'] ?: get_the_title() ) ) ) ) ) ) ); // le retour à la ligne du titre devient une espace ?></span><?php echo schiesser_logo_svg( 'droit' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></h1>
		<a class="hero-fleche" href="#apres-hero" aria-label="<?php echo esc_attr( schiesser_t( 'Nach unten' ) ); ?>"><svg width="22" height="40" viewBox="0 0 22 40" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M11 0v38M1 28l10 10 10-10"/></svg></a>
	</div>
</section>
<span id="apres-hero" class="ancre-apres-hero" aria-hidden="true"></span>
	<?php return; endif; ?>
	<div class="hero-copy">
		<div class="hero-inner">
			<?php if ( ! empty( $a['ariane'] ) && ! is_front_page() ) : ?>
				<nav class="crumb" aria-label="<?php echo esc_attr( schiesser_t( 'Brotkrümelnavigation' ) ); ?>">
					<a href="<?php echo esc_url( schiesser_url_accueil() ); ?>"><?php echo esc_html( schiesser_t( 'Startseite' ) ); ?></a>
					<span aria-hidden="true">·</span>
					<span aria-current="page"><?php echo esc_html( get_the_title() ); ?></span>
				</nav>
			<?php endif; ?>

			<?php if ( '' !== trim( wp_strip_all_tags( (string) ( $a['surtitre'] ?? '' ) ) ) ) : // petit titre au-dessus du grand titre (de nouveau affiché depuis la version 1.0) ?>
				<p class="hero-sur"><?php echo schiesser_kses_titre( schiesser_t( (string) $a['surtitre'] ) ); // phpcs:ignore WordPress.Security.EscapeOutput ?></p>
			<?php endif; ?>

			<h1><?php echo schiesser_kses_titre( $a['titre'] ?: get_the_title() ); // phpcs:ignore WordPress.Security.EscapeOutput ?></h1>

			<?php if ( ! empty( $a['texte'] ) ) : ?>
				<p class="hero-sub<?php echo mb_strlen( wp_strip_all_tags( (string) $a['texte'] ) ) <= 90 ? ' hero-sub--ligne' : ''; // une phrase courte : une seule ligne sur grand écran ?>"><?php echo schiesser_kses_titre( $a['texte'] ); // phpcs:ignore WordPress.Security.EscapeOutput ?></p>
			<?php endif; ?>

			<?php if ( $boutons ) : ?>
				<div class="hero-actions">
					<?php foreach ( $boutons as $b ) : ?>
						<a class="<?php echo esc_attr( $b['classe'] ); ?>" href="<?php echo esc_url( $b['lien'] ); ?>"<?php echo $b['pdf'] ? ' target="_blank" rel="noopener" type="application/pdf"' : ''; ?>>
							<span><?php echo esc_html( $b['texte'] ); ?></span><?php if ( $b['fleche'] ) : ?> <span class="a" aria-hidden="true">→</span><?php endif; ?>
						</a>
					<?php endforeach; ?>
				</div>
			<?php endif; ?>

			<?php
			if ( ! empty( $a['sceau'] ) ) {
				echo schiesser_sceau_svg(); // phpcs:ignore WordPress.Security.EscapeOutput
			}
			?>
		</div>
	</div>
</section>
