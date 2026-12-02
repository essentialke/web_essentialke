import { collectionCategories, copyDefaultCategories, storefrontProductCategories } from "./src/config/catalog.js";

const origin = "https://essentialke.co.ke";
const escapeMarkup = (text) => text.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[character]);

export function categoryDiscovery(apiUrl) {
    let links = [];
    return {
        name: "category-discovery",
        apply: "build",
        async buildStart() {
            let catalog = copyDefaultCategories();
            if (apiUrl) {
                try {
                    const response = await fetch(`${apiUrl.replace(/\/+$/, "")}/contents/categories`, {
                        signal: AbortSignal.timeout(5000),
                    });
                    if (response.status !== 404) {
                        if (!response.ok) throw new Error(`HTTP ${response.status}`);
                        const result = await response.json();
                        if (!Array.isArray(result.content?.categories)) throw new Error("Invalid catalog");
                        catalog = result.content.categories;
                    }
                } catch (error) {
                    this.warn(`Using default categories for discovery because the CMS catalog is unavailable: ${error.message}`);
                }
            }
            links = [
                ...storefrontProductCategories(catalog).map(({ name }) => ({
                    name, href: `/products?${new URLSearchParams({ category: name })}`,
                })),
                ...collectionCategories(catalog).map(({ name }) => ({
                    name, href: `/products?${new URLSearchParams({ collection: name })}`,
                })),
            ];
        },
        transformIndexHtml() {
            const items = links.map(({ name, href }) =>
                `<li><a href="${escapeMarkup(href)}">${escapeMarkup(name)}</a></li>`,
            ).join("");
            return [{
                tag: "noscript",
                children: `<nav aria-label="Shop by category"><ul>${items}</ul></nav>`,
                injectTo: "body",
            }];
        },
        generateBundle() {
            const urls = new Set(["/", "/products", ...links.map(({ href }) => href)]);
            this.emitFile({
                type: "asset",
                fileName: "sitemap.xml",
                source: [
                    '<?xml version="1.0" encoding="UTF-8"?>',
                    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
                    ...Array.from(urls, (url) => `  <url><loc>${escapeMarkup(origin + url)}</loc></url>`),
                    "</urlset>",
                    "",
                ].join("\n"),
            });
        },
    };
}
