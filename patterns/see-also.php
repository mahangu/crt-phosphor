<?php
/**
 * Title: See ALSO — blogroll
 * Slug: crt-phosphor/see-also
 * Categories: crt-phosphor
 * Description: A file-listing grid styled like directory entries for a blogroll.
 */
?>
<!-- wp:group {"style":{"spacing":{"margin":{"top":"3rem"}}},"layout":{"type":"constrained"}} -->
<div class="wp-block-group" style="margin-top:3rem">

	<!-- wp:heading {"level":2,"style":{"typography":{"fontSize":"1.1rem","fontWeight":"400"}}} -->
	<h2 class="wp-block-heading" style="font-size:1.1rem;font-weight:400"><span class="crt-prompt__user">you@wordpress</span><span class="crt-prompt__sym">:</span><span class="crt-prompt__path">~</span><span class="crt-prompt__sym">$</span> cat ~/.blogroll</h2>
	<!-- /wp:heading -->

	<!-- wp:html -->
	<div class="crt-file-grid">
		<a class="crt-file-grid__item" href="https://example.com/" target="_blank" rel="noopener noreferrer"><span class="crt-file-grid__name">jane_doe/</span><span class="crt-file-grid__meta">example.com</span></a>
		<a class="crt-file-grid__item" href="https://example.org/" target="_blank" rel="noopener noreferrer"><span class="crt-file-grid__name">john_smith/</span><span class="crt-file-grid__meta">example.org</span></a>
		<a class="crt-file-grid__item" href="https://example.net/" target="_blank" rel="noopener noreferrer"><span class="crt-file-grid__name">alice_wonder/</span><span class="crt-file-grid__meta">example.net</span></a>
	</div>
	<!-- /wp:html -->

</div>
<!-- /wp:group -->
