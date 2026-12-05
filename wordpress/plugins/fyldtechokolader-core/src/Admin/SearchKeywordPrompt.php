<?php
/**
 * Adds a reusable AI prompt under the chocolate keyword field.
 *
 * @package FyldtechokoladerCore
 */

namespace Fyldtechokolader\Core\Admin;

use Fyldtechokolader\Core\Content\ChocolateRepository;
use Fyldtechokolader\Core\Content\ContentRegistrar;
use Fyldtechokolader\Core\Content\TextNormalizer;
use WP_Post;

defined( 'ABSPATH' ) || exit;

final class SearchKeywordPrompt {
	public function __construct( private ChocolateRepository $chocolates ) {}

	public function enqueue( string $hook ): void {
		$screen = get_current_screen();
		if ( ! in_array( $hook, array( 'post.php', 'post-new.php' ), true ) || ContentRegistrar::POST_TYPE !== $screen?->post_type ) {
			return;
		}

		wp_enqueue_script(
			'fyldtechokolader-keyword-prompt',
			plugins_url( 'assets/search-keyword-prompt.js', FYLDTECHOKOLADER_CORE_FILE ),
			array(),
			FYLDTECHOKOLADER_CORE_VERSION,
			true
		);
	}

	public function render(): void {
		$post = get_post();
		if ( ! $post instanceof WP_Post || ContentRegistrar::POST_TYPE !== $post->post_type || ! current_user_can( 'edit_post', $post->ID ) ) {
			return;
		}

		$title = TextNormalizer::plain( $post->post_title );
		if ( 'auto-draft' === $post->post_status || '' === $title ) {
			echo '<p>' . esc_html__( 'Gem kladden med et navn, og genindlæs siden for at få en prompt.', 'fyldtechokolader-core' ) . '</p>';
			return;
		}

		$data   = wp_json_encode(
			array(
				'Navn'             => $title,
				'Smagsbeskrivelse' => $this->chocolates->description( $post ),
			),
			JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT
		);
		$prompt = "Foreslå op til 8 danske søgeord til denne fyldte chokolade. Brug kun navnet og smagsbeskrivelsen som kildedata.\n"
			. "Foreslå relevante synonymer, almindelige varianter og bredere søgeord, som en besøgende kunne bruge. Skriv kun ord, der har tydelig støtte i teksten. Gæt ikke på ingredienser, allergener eller egenskaber. Undlad dubletter.\n"
			. "Svar med ét søgeord eller én kort søgefrase pr. linje. Brug ingen punkttegn, nummerering eller forklaringer.\n\n"
			. $data;
		?>
		<div data-ft-keyword-prompt>
			<p><?php esc_html_e( 'Prompten bruger den gemte version. Hvis du ændrer navn eller smagsbeskrivelse, så gem og genindlæs siden først.', 'fyldtechokolader-core' ); ?></p>
			<p>
				<button type="button" class="button" data-ft-copy-prompt><?php esc_html_e( 'Kopiér prompt', 'fyldtechokolader-core' ); ?></button>
				<span role="status" data-ft-copy-status></span>
			</p>
			<details>
				<summary><?php esc_html_e( 'Vis prompt til AI', 'fyldtechokolader-core' ); ?></summary>
				<textarea class="widefat" rows="9" readonly aria-label="<?php esc_attr_e( 'Prompt til AI', 'fyldtechokolader-core' ); ?>"><?php echo esc_textarea( $prompt ); ?></textarea>
			</details>
		</div>
		<?php
	}
}
