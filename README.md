# EduPro — GitHub Pages / LocalStorage edition

This Angular 19 project runs entirely in the browser. It does not require MySQL, Node.js backend, PHP, or an API server.

## Run locally

```bash
npm install
npm start
```

Open `http://localhost:4200`.

## Admin demo login

- Email: `admin@edupro.com`
- Password: `Admin@123`

After logging in, add categories and courses from the admin dashboard. New courses, user accounts, cart, wishlist, orders and contact messages are saved in the current browser's `localStorage`.

## Build for GitHub Pages

```bash
npm install
npm run build -- --base-href ./
```

Publish the generated browser files from `dist/kiritfinalproject/browser` to GitHub Pages (or configure GitHub Actions to publish that folder). If your Angular build output differs, use the folder containing `index.html`.

## Important limitations

- `localStorage` belongs to one browser and one website origin. Visitors do not share accounts, courses added by an admin, carts, orders, or contact messages.
- Clearing browser data removes the saved information. Storage is limited and is not a substitute for a real database or backup.
- The demo admin credentials and user passwords are stored client-side. This is suitable only for a demo/college project, not real payments or production authentication.
- Checkout is a local demo only; no payment is processed and no order is sent to a business server.
