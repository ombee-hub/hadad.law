# Benny Hadad, Law Office & Notary

A static website (HTML / CSS / JS) for Benny Hadad, a lawyer and notary in Ashdod, rebuilt from www.hadad.law in the OMBee site structure. Hebrew, RTL.

## Structure
- `index.html`: home page (hero, practice areas, mini purchase-tax calculator, reviews, topics ticker).
- Practice areas: `real-estate-transactions.html`, `real-estate-tax.html`, `real-estate-valuation.html`, `property-disputes.html`, `wills-and-inheritance.html`, `lasting-power-of-attorney.html`, `notary.html`.
- `purchase-tax-calculator.html`: full purchase-tax calculator (2026 brackets, set in `js/main.js`).
- `knowledge.html` and articles: `apartment-purchase-guide.html`, `bought-before-selling.html`, `single-apartment-purchase-tax.html`.
- `about.html`, `contact.html` (form opens WhatsApp), `accessibility.html`, `privacy.html`, `404.html`.
- `css/`, `js/` (`main.js`, `accessibility.js`, `cookies.js`), `fonts/` (Assistant), `images/` (all WebP).
- `sitemap.xml`, `robots.txt`, `.htaccess` (301 redirects from the old site's URLs, Apache).

## Running
No build step: open `index.html` in a browser, or serve the folder from any static server.

## Credit
Design & development: [OMBee](https://ombee.co.il/)
