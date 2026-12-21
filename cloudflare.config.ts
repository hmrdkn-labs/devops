import { bindings, defineConfig } from "cf/config";

// Modes: "production" (cf deploy), "development" (cf dev), "e2e" (the Playwright server: a guest
// Worker with no database or auth binding, like the unbound preview in docs/PREVIEW-CHECKLIST.md).
export default defineConfig(({ mode }) => {
	if (mode === "e2e") {
		return {
			worker: {
				name: "hmrdkn-labs-devops-e2e",
				compatibilityDate: "2026-08-27",
				compatibilityFlags: ["nodejs_compat"],
			},
		};
	}
	return {
		worker: {
			name: "hmrdkn-labs-devops",
			compatibilityDate: "2026-08-27",
			compatibilityFlags: ["nodejs_compat"],
			// The Worker's only address. workers.dev and preview URLs stay off, as deployed.
			workersDev: false,
			previewUrls: false,
			domains: ["devops.hamardikan.com"],
			observability: { enabled: true },
			env: {
				// Found by name at deploy (the existing database). `cf dev` uses a local database with this id.
				DB: bindings.d1(
					mode === "development"
						? { name: "hmrdkn-devops", id: "00000000-0000-4000-8000-000000000000" }
						: { name: "hmrdkn-devops" },
				),
				BETTER_AUTH_URL: bindings.text("https://devops.hamardikan.com"),
				ENVIRONMENT: bindings.text("production"),
				BETTER_AUTH_SECRET: bindings.secret(),
				GOOGLE_CLIENT_ID: bindings.secret(),
				GOOGLE_CLIENT_SECRET: bindings.secret(),
				OWNER_IDENTITIES: bindings.secret(),
			},
		},
	};
});
