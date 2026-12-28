<?php
/**
 * Sovassa AI Solutions Architect - Interactive Copilot Widget.
 *
 * @package Sovassa
 */
?>
<!-- Sovassa AI Copilot Floating Launcher -->
<div id="sovassa-ai-copilot" class="ai-copilot" aria-label="Sovassa AI Solutions Architect">
	<button id="ai-copilot-trigger" class="ai-copilot__trigger" type="button" aria-expanded="false"
		aria-controls="ai-copilot-drawer" aria-label="Open Sovassa AI Solutions Architect Assistant">
		<span class="ai-copilot__halo" aria-hidden="true"></span>
		<span class="ai-copilot__icon">
			<svg viewBox="0 0 28 24" aria-hidden="true" width="28" height="24">
				<path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="M3.5 20 9 6l5.5 14M5.6 15.2h6.8M21 12.5V20" />
				<path fill="currentColor" d="M21 0.7999999999999998Q21.79 4.41 25.4 5.2Q21.79 5.99 21 9.600000000000001Q20.21 5.99 16.6 5.2Q20.21 4.41 21 0.7999999999999998Z" />
			</svg>
		</span>
		<span class="ai-copilot__label">
			<strong>Ask Sovassa</strong>
		</span>
	</button>

	<!-- Conversational Glassmorphism Drawer -->
	<div id="ai-copilot-drawer" class="ai-copilot__drawer" hidden aria-hidden="true" role="dialog" aria-modal="true"
		aria-labelledby="ai-copilot-title">
		<div class="ai-copilot__header">
			<div class="ai-copilot__profile">
				<div class="ai-copilot__avatar">
					<svg viewBox="0 0 28 24" aria-hidden="true" width="26" height="22">
						<path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="M3.5 20 9 6l5.5 14M5.6 15.2h6.8M21 12.5V20" />
						<path fill="currentColor" d="M21 0.7999999999999998Q21.79 4.41 25.4 5.2Q21.79 5.99 21 9.600000000000001Q20.21 5.99 16.6 5.2Q20.21 4.41 21 0.7999999999999998Z" />
					</svg>
				</div>
				<div>
					<h3 id="ai-copilot-title" class="ai-copilot__name">Sovassa AI Solutions Architect</h3>
					<p class="ai-copilot__status"><span class="ai-copilot__dot"></span> Active · 2026 Production
						Intelligence</p>
				</div>
			</div>
			<button type="button" class="ai-copilot__close" id="ai-copilot-close" aria-label="Close AI Assistant">
				<svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18">
					<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
						d="M6 18L18 6M6 6l12 12" />
				</svg>
			</button>
		</div>

		<div class="ai-copilot__body" id="ai-copilot-messages">
			<!-- Welcoming Message -->
			<div class="ai-msg ai-msg--bot">
				<div class="ai-msg__content">
					<p>Hello! I am Sovassa's <strong>AI Solutions Architect</strong>. Whether you need stack
						recommendations, MVP pricing breakdowns, or want to explore our 4-stage sprint delivery, ask me
						anything below.</p>
				</div>
			</div>

			<!-- Prompt Suggestions -->
			<div class="ai-copilot__chips" id="ai-copilot-chips">
				<button type="button" class="ai-chip" data-query="mvp_cost">⚡ MVP Cost &amp; Timelines</button>
				<button type="button" class="ai-chip" data-query="booking">📅 Book 15-Min Discovery Call</button>
				<button type="button" class="ai-chip" data-query="telehealth">🏥 Telemedicine Architecture</button>
				<button type="button" class="ai-chip" data-query="taxi">🚕 Taxi Dispatch Stack</button>
				<button type="button" class="ai-chip" data-query="marketplace">🛍️ Multi-Vendor Escrow</button>
				<button type="button" class="ai-chip" data-query="process">🛠️ 4-Stage Sprint Blueprint</button>
				<button type="button" class="ai-chip" data-query="audit">📋 Free 15-Min Architecture Audit</button>
			</div>
		</div>

		<!-- Chat Input Bar -->
		<form class="ai-copilot__footer" id="ai-copilot-form">
			<input type="text" id="ai-copilot-input" class="ai-copilot__input"
				placeholder="Ask about stacks, costs, or architectures..." autocomplete="off">
			<button type="submit" class="ai-copilot__send" aria-label="Send question">
				<svg viewBox="0 0 24 24" aria-hidden="true" width="16" height="16">
					<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
						stroke-linejoin="round" d="M5 12h14M12 5l7 7-7 7" />
				</svg>
			</button>
		</form>
	</div>
</div>