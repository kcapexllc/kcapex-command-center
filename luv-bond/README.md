# Luv Bond website

Plain HTML, CSS and JavaScript. No build step.

- `index.html`, `shop.html`, `story.html`, `stylists.html`, `contact.html`: the five pages. The header and footer are repeated in each, so change them in all five.
- `thanks.html`: shown after a form is sent.
- `styles.css`: all styling. `site.js`: menu and scroll-in motion.
- `shop.js`: cart and checkout. Set each product's `price` and the payment accounts in `CONFIG` at the top. Until a product has a price it shows "Price coming soon" and the cart stays hidden.

Hosting: Netlify, base directory `luv-bond`. Turn on form detection for the `launch-list`, `wholesale` and `orders` forms.
