<?php
/**
 * Pied de page (design 1.0) : logo doré centré, présentation, réseaux,
 * trois colonnes (Besuch, Kontakt, Entdecken), mentions légales.
 * Tout vient des « Réglages de la maison » et des menus.
 */
defined( 'ABSPATH' ) || exit;

$tel     = schiesser_reglage( 'telephone' );
$email   = schiesser_reglage( 'email' );
$ig      = schiesser_reglage( 'instagram' );
$fb      = schiesser_reglage( 'facebook' );
$rue     = schiesser_reglage( 'rue' );
$ville   = schiesser_reglage( 'ville' );
$mention = schiesser_page( 'mentions', false );
$contact = schiesser_page( 'contact' );
$prive   = schiesser_page( 'datenschutz' );
$prive   = $prive ? get_permalink( $prive ) : get_privacy_policy_url();
$credit  = array( 'de' => 'Website erstellt von', 'en' => 'Website created by', 'fr' => 'Site réalisé par' );
$langue  = function_exists( 'schiesser_langue' ) ? schiesser_langue() : 'de';
?>
<?php do_action( 'schiesser_avant_pied' ); ?>
</main>

<footer class="site-footer pied">
	<div class="wrap">
		<a class="brand logo-pied" href="<?php echo esc_url( schiesser_url_accueil() ); ?>" aria-label="<?php echo esc_attr( get_bloginfo( 'name' ) . ', ' . schiesser_t( 'Startseite' ) ); ?>"><?php schiesser_logo(); ?></a>
		<?php if ( schiesser_reglage( 'presentation' ) ) : ?>
			<p class="pied-presentation"><?php echo esc_html( schiesser_reglage( 'presentation' ) ); ?></p>
		<?php endif; ?>
		<?php if ( $ig || $fb ) : ?>
			<div class="pied-reseaux">
				<?php if ( $ig ) : ?><a href="<?php echo esc_url( $ig ); ?>" rel="noopener" target="_blank">Instagram</a><?php endif; ?>
				<?php if ( $fb ) : ?><a href="<?php echo esc_url( $fb ); ?>" rel="noopener" target="_blank">Facebook</a><?php endif; ?>
			</div>
		<?php endif; ?>
		<div class="pied-cols">
			<div class="fcol">
				<h2 class="fcol-titre"><?php echo esc_html( schiesser_t( 'Besuch' ) ); ?></h2>
				<span class="fcol-txt"><?php echo esc_html( implode( ', ', array_filter( schiesser_adresse_lignes() ) ) ); ?></span>
				<span class="fcol-txt"><?php echo esc_html( schiesser_horaires_resume() ); ?></span>
			</div>
			<div class="fcol">
				<h2 class="fcol-titre"><?php echo esc_html( schiesser_t( 'Kontakt' ) ); ?></h2>
				<?php if ( $tel ) : ?><a href="<?php echo esc_url( schiesser_lien_tel() ); ?>"><?php echo esc_html( $tel ); ?></a><?php endif; ?>
				<?php if ( $email ) : ?><a href="<?php echo esc_url( 'mailto:' . $email ); ?>"><?php echo esc_html( $email ); ?></a><?php endif; ?>
				<?php if ( $contact ) : ?><a href="<?php echo esc_url( get_permalink( $contact ) ); ?>"><?php echo esc_html( get_the_title( $contact ) ); ?></a><?php endif; ?>
			</div>
			<nav class="fcol" aria-label="<?php echo esc_attr( schiesser_t( 'Entdecken' ) ); ?>">
				<h2 class="fcol-titre"><?php echo esc_html( schiesser_t( 'Entdecken' ) ); ?></h2>
				<?php foreach ( schiesser_liens_menu( 'pied' ) as $lien ) : ?>
					<a href="<?php echo esc_url( $lien['url'] ); ?>"><?php echo esc_html( $lien['titre'] ); ?></a>
				<?php endforeach; ?>
			</nav>
		</div>
		<div class="fbottom">
			<span>© <?php echo esc_html( wp_date( 'Y' ) ); ?> <?php echo esc_html( get_bloginfo( 'name' ) ); ?></span>
			<span class="x-legal">
				<?php if ( $mention && 'publish' === $mention->post_status ) : ?><a href="<?php echo esc_url( get_permalink( $mention ) ); ?>"><?php echo esc_html( get_the_title( $mention ) ); ?></a><?php endif; ?>
				<?php if ( $prive ) : ?><a href="<?php echo esc_url( $prive ); ?>"><?php echo esc_html( schiesser_t( 'Datenschutz' ) ); ?></a><?php endif; ?>
				<?php do_action( 'schiesser_liens_legaux' ); // lien « Cookie-Einstellungen » de l'extension Cookies ?>
				<span class="x-agence"><?php echo esc_html( $credit[ $langue ] ?? $credit['de'] ); ?> <a href="https://aurea-media.fr/realisations/confiserie-schiesser/">Aurea Media</a></span>
			</span>
			<span><?php echo esc_html( implode( ' · ', array_filter( array( $rue, $ville ) ) ) ); ?></span>
		</div>
	</div>
</footer>

</div><!-- .pg -->
<?php wp_footer(); ?>
</body>
</html>
