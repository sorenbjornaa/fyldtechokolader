<?php
/**
 * Renders and saves the native WordPress editing panels.
 *
 * @package FyldtechokoladerCore
 */

namespace Fyldtechokolader\Core\Admin;

use Fyldtechokolader\Core\Content\ContentRegistrar;
use WP_Post;

defined( 'ABSPATH' ) || exit;

final class EditorialFields {
	private const NONCE = 'ft_editorial_fields_nonce';

	public function __construct( private SearchKeywordPrompt $prompt ) {}

	public function register( WP_Post $post ): void {
		if ( ContentRegistrar::POST_TYPE === $post->post_type ) {
			remove_meta_box( 'tagsdiv-chokolade_typer', $post->post_type, 'side' );
			remove_meta_box( 'chokolade_typerdiv', $post->post_type, 'side' );
		}

		add_meta_box(
			'fyldtechokolader-editorial-fields',
			match ( $post->post_type ) {
				ContentRegistrar::POST_TYPE => __( 'Chokolade – data', 'fyldtechokolader-core' ),
				default => $this->is_front_page( $post ) ? __( 'Forside – indhold', 'fyldtechokolader-core' ) : __( 'Årgangsside', 'fyldtechokolader-core' ),
			},
			array( $this, 'render' ),
			$post->post_type
		);
	}

	public function enqueue( string $hook ): void {
		if ( ! in_array( $hook, array( 'post.php', 'post-new.php' ), true ) ) {
			return;
		}

		$screen = get_current_screen();
		if ( ContentRegistrar::POST_TYPE === $screen?->post_type ) {
			wp_enqueue_script( 'fyldtechokolader-keyword-prompt', plugins_url( 'assets/search-keyword-prompt.js', FYLDTECHOKOLADER_CORE_FILE ), array(), FYLDTECHOKOLADER_CORE_VERSION, true );
			$dependencies = $screen->is_block_editor() ? array( 'wp-dom-ready', 'wp-editor' ) : array( 'wp-dom-ready' );
			wp_enqueue_script( 'fyldtechokolader-shell-editor', plugins_url( 'assets/shell-editor.js', FYLDTECHOKOLADER_CORE_FILE ), $dependencies, FYLDTECHOKOLADER_CORE_VERSION, true );
		} elseif ( 'page' === $screen?->post_type ) {
			wp_enqueue_media();
			wp_enqueue_script( 'fyldtechokolader-editorial-image', plugins_url( 'assets/editorial-image.js', FYLDTECHOKOLADER_CORE_FILE ), array( 'media-editor' ), FYLDTECHOKOLADER_CORE_VERSION, true );
		}
	}

	public function render( WP_Post $post ): void {
		wp_nonce_field( $this->nonce_action( $post->ID ), self::NONCE );
		if ( ContentRegistrar::POST_TYPE === $post->post_type ) {
			$this->render_shell_types( $post );
		}
		if ( 'page' === $post->post_type && ! $this->is_front_page( $post ) ) {
			echo '<p>' . esc_html__( 'Udfyld produktionsåret for at vise siden som en årgangsside. Lad året være tomt på almindelige sider.', 'fyldtechokolader-core' ) . '</p>';
		}

		foreach ( $this->fields( $post ) as $key => $field ) {
			$this->render_field( $post, $key, $field );
			if ( ContentRegistrar::SEARCH_KEYWORDS_META === $key ) {
				$this->prompt->render( $post );
			}
		}
	}

	public function save( int $post_id, WP_Post $post ): void {
		if ( ! in_array( $post->post_type, array( ContentRegistrar::POST_TYPE, 'page' ), true ) ||
			wp_is_post_revision( $post_id ) || wp_is_post_autosave( $post_id ) ||
			( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) ||
			! current_user_can( 'edit_post', $post_id ) ) {
			return;
		}

		$nonce = isset( $_POST[ self::NONCE ] ) && is_string( $_POST[ self::NONCE ] ) ? sanitize_text_field( wp_unslash( $_POST[ self::NONCE ] ) ) : '';
		if ( ! wp_verify_nonce( $nonce, $this->nonce_action( $post_id ) ) ) {
			return;
		}

		if ( ContentRegistrar::POST_TYPE === $post->post_type ) {
			$this->save_shell_types( $post_id );
		}

		foreach ( $this->fields( $post ) as $key => $field ) {
			if ( ! isset( $_POST['ft_editorial_fields'][ $key ] ) || ! is_string( $_POST['ft_editorial_fields'][ $key ] ) ) {
				continue;
			}

			$saved = (string) get_post_meta( $post_id, $key, true );
			// The field allowlist and type-specific sanitizer constrain submitted values.
			$raw = wp_unslash( $_POST['ft_editorial_fields'][ $key ] ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
			if ( str_replace( "\r\n", "\n", $raw ) === str_replace( "\r\n", "\n", $this->display_value( $saved, $field[1] ) ) ) {
				continue;
			}
			$value = $this->sanitize_value( $raw, $field );
			if ( null !== $value && $value !== $saved ) {
				update_post_meta( $post_id, $key, wp_slash( $value ) );
			}
		}
	}

	private function render_shell_types( WP_Post $post ): void {
		$taxonomy = get_taxonomy( ContentRegistrar::SHELL_TAXONOMY );
		if ( ! $taxonomy || ! current_user_can( $taxonomy->cap->assign_terms ) ) {
			return;
		}

		$terms   = get_terms(
			array(
				'taxonomy'   => $taxonomy->name,
				'hide_empty' => false,
			)
		);
		$current = wp_get_object_terms( $post->ID, $taxonomy->name, array( 'fields' => 'ids' ) );
		if ( ! is_array( $terms ) || ! is_array( $current ) ) {
			return;
		}
		?>
		<fieldset data-ft-shell-types>
			<legend><strong><?php esc_html_e( 'Skaltyper', 'fyldtechokolader-core' ); ?></strong></legend>
			<p class="description"><?php esc_html_e( 'Vælg én eller to typer, som skal vises på sitet.', 'fyldtechokolader-core' ); ?></p>
			<?php foreach ( $terms as $term ) : ?>
				<label>
					<input type="checkbox" name="ft_shell_types[]" value="<?php echo esc_attr( $term->term_id ); ?>" <?php checked( in_array( $term->term_id, $current, true ) ); ?>>
					<?php echo esc_html( $term->name ); ?>
				</label><br>
			<?php endforeach; ?>
		</fieldset>
		<?php
	}

	private function save_shell_types( int $post_id ): void {
		$taxonomy = get_taxonomy( ContentRegistrar::SHELL_TAXONOMY );
		if ( ! $taxonomy || ! current_user_can( $taxonomy->cap->assign_terms ) ||
			! isset( $_POST['ft_shell_types'] ) || ! is_array( $_POST['ft_shell_types'] ) ) {
			return;
		}

		// The panel nonce was checked by save(). Only existing terms in this taxonomy are accepted.
		$ids = array_values( array_unique( array_map( 'absint', array_filter( wp_unslash( $_POST['ft_shell_types'] ), 'is_scalar' ) ) ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing,WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
		if ( ! $ids || count( $ids ) > 2 ) {
			return;
		}
		foreach ( $ids as $id ) {
			if ( ! term_exists( $id, $taxonomy->name ) ) {
				return;
			}
		}

		wp_set_object_terms( $post_id, $ids, $taxonomy->name );
	}

	/**
	 * @return array<string,array{0:string,1:string,2?:int}>
	 */
	private function fields( WP_Post $post ): array {
		if ( ContentRegistrar::POST_TYPE === $post->post_type ) {
			return array(
				'smagsbeskrivelse'                     => array( __( 'Smagsbeskrivelse', 'fyldtechokolader-core' ), 'textarea', 240 ),
				ContentRegistrar::SEARCH_KEYWORDS_META => array( __( 'Søgeord', 'fyldtechokolader-core' ), 'textarea', 600 ),
				'produktionsaar'                       => array( __( 'Produktionsår', 'fyldtechokolader-core' ), 'year' ),
				'produktionsdato'                      => array( __( 'Produktionsdato', 'fyldtechokolader-core' ), 'date' ),
				'badge'                                => array( __( 'Badge', 'fyldtechokolader-core' ), 'text', 40 ),
			);
		}
		if ( $this->is_front_page( $post ) ) {
			return array(
				'ft_hero_eyebrow'             => array( __( 'Hero – overlinje', 'fyldtechokolader-core' ), 'text' ),
				'ft_hero_heading'             => array( __( 'Hero – H1-overskrift', 'fyldtechokolader-core' ), 'text' ),
				'ft_hero_description'         => array( __( 'Hero – beskrivelse', 'fyldtechokolader-core' ), 'textarea' ),
				'ft_hero_button_label'        => array( __( 'Hero – knaptekst', 'fyldtechokolader-core' ), 'text' ),
				'ft_hero_image'               => array( __( 'Hero – samlingsbillede', 'fyldtechokolader-core' ), 'image' ),
				'ft_introduction_eyebrow'     => array( __( 'Introduktion – overlinje', 'fyldtechokolader-core' ), 'text' ),
				'ft_introduction_heading'     => array( __( 'Introduktion – overskrift', 'fyldtechokolader-core' ), 'text' ),
				'ft_introduction_description' => array( __( 'Introduktion – brødtekst', 'fyldtechokolader-core' ), 'textarea' ),
			);
		}

		return array(
			ContentRegistrar::LANDING_YEAR_META => array( __( 'Produktionsår', 'fyldtechokolader-core' ), 'year' ),
			'ft_landing_eyebrow'                => array( __( 'Overlinje', 'fyldtechokolader-core' ), 'text' ),
			'ft_landing_heading'                => array( __( 'H1-overskrift', 'fyldtechokolader-core' ), 'text' ),
			'ft_landing_description'            => array( __( 'Introduktion', 'fyldtechokolader-core' ), 'textarea' ),
			'ft_landing_image'                  => array( __( 'Topbillede', 'fyldtechokolader-core' ), 'image' ),
		);
	}

	private function render_field( WP_Post $post, string $key, array $field ): void {
		list( $label, $type ) = $field;
		$id                   = 'ft-editorial-' . $key;
		$name                 = 'ft_editorial_fields[' . $key . ']';
		$value                = $this->display_value( (string) get_post_meta( $post->ID, $key, true ), $type );

		if ( 'image' === $type ) {
			$url = wp_get_attachment_image_url( (int) $value, 'thumbnail' );
			?>
			<div data-ft-editorial-image>
				<p><strong id="<?php echo esc_attr( $id ); ?>"><?php echo esc_html( $label ); ?></strong></p>
				<input type="hidden" name="<?php echo esc_attr( $name ); ?>" value="<?php echo esc_attr( $value ); ?>">
				<p data-ft-image-preview <?php echo $url ? '' : 'hidden'; ?>>
					<img 
					<?php
					if ( $url ) :
						?>
						src="<?php echo esc_url( $url ); ?>"<?php endif; ?> alt="" width="96">
				</p>
				<p>
					<button type="button" class="button" data-ft-choose-image aria-describedby="<?php echo esc_attr( $id ); ?>"><?php esc_html_e( 'Vælg billede', 'fyldtechokolader-core' ); ?></button>
					<button type="button" class="button" data-ft-remove-image aria-describedby="<?php echo esc_attr( $id ); ?>" <?php echo $value ? '' : 'hidden'; ?>><?php esc_html_e( 'Fjern billede', 'fyldtechokolader-core' ); ?></button>
				</p>
			</div>
			<?php
			return;
		}
		?>
		<p>
			<label for="<?php echo esc_attr( $id ); ?>"><strong><?php echo esc_html( $label ); ?></strong></label><br>
			<?php if ( 'textarea' === $type ) : ?>
				<textarea class="widefat" rows="<?php echo ContentRegistrar::SEARCH_KEYWORDS_META === $key ? '4' : '3'; ?>" id="<?php echo esc_attr( $id ); ?>" name="<?php echo esc_attr( $name ); ?>" 
															<?php
															if ( isset( $field[2] ) ) :
																?>
					maxlength="<?php echo esc_attr( $field[2] ); ?>"<?php endif; ?>><?php echo esc_textarea( $value ); ?></textarea>
			<?php else : ?>
				<input class="<?php echo 'text' === $type ? 'widefat' : 'regular-text'; ?>" type="<?php echo esc_attr( 'year' === $type ? 'number' : $type ); ?>" id="<?php echo esc_attr( $id ); ?>" name="<?php echo esc_attr( $name ); ?>" value="<?php echo esc_attr( $value ); ?>" 
										<?php
										if ( 'year' === $type ) :
											?>
					min="2000" max="2100" step="1"<?php endif; ?> <?php
					if ( isset( $field[2] ) ) :
						?>
					maxlength="<?php echo esc_attr( $field[2] ); ?>"<?php endif; ?>>
			<?php endif; ?>
			<?php if ( ContentRegistrar::SEARCH_KEYWORDS_META === $key ) : ?>
				<span class="description"><?php esc_html_e( 'Skriv ét godkendt søgeord pr. linje, eller adskil ordene med komma.', 'fyldtechokolader-core' ); ?></span>
			<?php endif; ?>
		</p>
		<?php
	}

	private function display_value( string $value, string $type ): string {
		if ( 'date' === $type && preg_match( '/^(\d{4})(\d{2})(\d{2})$/D', $value, $date ) ) {
			return implode( '-', array_slice( $date, 1 ) );
		}
		return $value;
	}

	private function sanitize_value( string $raw, array $field ): ?string {
		$type  = $field[1];
		$value = 'textarea' === $type ? sanitize_textarea_field( $raw ) : sanitize_text_field( $raw );
		if ( '' === $value ) {
			return '';
		}

		switch ( $type ) {
			case 'year':
				return preg_match( '/^(20\d{2}|2100)$/D', $value ) ? $value : null;
			case 'date':
				if ( ! preg_match( '/^(\d{4})-(\d{2})-(\d{2})$/D', $value, $date ) ||
					! checkdate( (int) $date[2], (int) $date[3], (int) $date[1] ) ) {
					return null;
				}
				return $date[1] . $date[2] . $date[3];
			case 'image':
				return ctype_digit( $value ) && wp_attachment_is_image( (int) $value ) ? (string) (int) $value : null;
			default:
				return isset( $field[2] ) ? mb_substr( $value, 0, $field[2] ) : $value;
		}
	}

	private function is_front_page( WP_Post $post ): bool {
		return (int) get_option( 'page_on_front' ) === $post->ID;
	}

	private function nonce_action( int $post_id ): string {
		return 'ft_save_editorial_fields_' . $post_id;
	}
}
