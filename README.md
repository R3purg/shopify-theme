# viskasvejai-theme

Shopify theme for Jos Pyné.

## Commands

```
shopify theme dev      # local development against the store
shopify theme check    # lint
```

## Store setup

The theme expects the following in Shopify admin. Missing items are hidden or shown as placeholders.

**Menus** (Content > Menus)

| Handle | Used for |
| --- | --- |
| `main-menu` | Header |
| `footer-shop`, `footer-help`, `footer` | Footer columns "Shop", "Help", "Company" |
| `collection-chips` | Category chips on collection pages |

The legal page has anchors for menu links: `/pages/legal#shipping`, `#refunds`, `#privacy`, `#terms`.

**Collections:** `cardigans`, `sweaters`, `new-arrivals`. Choose the "Best sellers" collection in the theme editor.

**Pages** (assign the matching theme template)

| Page | Template |
| --- | --- |
| About (handle `about`) | `about` |
| Contact | `contact` |
| Legal (handle `legal`) | `legal` |
| Size guide (handle `size-guide`, holds the size table) | default |

**Policies** (Settings > Policies): the legal page shows the shipping, refund, privacy and terms policies. The returns window is 14 days.

**Products:** an option named `Color`, color swatches, a product type, and the tag `new` for the "New" badge. Pieces are made to order with custom sizing, so there is no `Size` option (the size guide link only appears when a product has one). Star ratings need a reviews app. Filters and recommendations are configured in the Search & Discovery app.

**Languages:** English (default) and Lithuanian. Fixed theme text is in `locales/en.default.json` and `locales/lt.json`; change both together. Section text from the theme editor, products, collections, pages, menus and policies are translated in Shopify (Translate & Adapt app). The EN/LT switcher appears once Lithuanian is published under Settings > Languages.

**Home page:** the stats row is hidden. Enable it in the theme editor once its figures are confirmed.
