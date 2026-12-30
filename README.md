# Vardhman Sintered Products

[Visit the live website](https://vspltest.vercel.app/) · [Explore the catalogue](https://vspltest.vercel.app/products) · [Make a product enquiry](https://vspltest.vercel.app/contact-us#enquiry)

Vardhman Sintered Products (VSPL) manufactures bronze, semi-bronze and iron bushes and structural parts for appliances and automotive applications. The website introduces the component through a familiar machine. As visitors scroll, a mixer grinder comes apart to reveal the bush inside.

[![VSPL homepage showing the mixer grinder against a dark studio background](docs/images/home.jpg)](https://vspltest.vercel.app/)

## Product catalogue

Buyers can explore eight bush designs, read a description of each part and submit an enquiry with a drawing or specification. The catalogue supports mouse, touch and keyboard interaction.

[![Products page on the deployed VSPL website](docs/images/products.jpg)](https://vspltest.vercel.app/products)

## Local development

Use Node.js 22 or 24 and npm. From the repository root, run:

```sh
npm ci
npm run dev
```

Open the local address printed in the terminal. Run `npm run typecheck` and `npm run build` to validate a change. Use `npm start` to preview the production build.

## Maintaining the site

| Area | Where to edit |
| --- | --- |
| Product names, descriptions and image outlines | [Shared catalogue](app/products/catalog.ts) |
| Company profile, principles and values | [About Us](app/about-us/Company.tsx) |
| Office details, contact links and map | [Contact information](app/contact.ts) |
| Enquiry delivery and attachment handling | [Contact endpoint](app/api/contact/route.ts) |

The site uses the Next.js App Router. Framer Motion links scroll position to the homepage canvas animation. On Vercel, use the Next.js preset with the repository root as the project directory and `main` as the production branch.

### Enquiry delivery

For email delivery on Vercel, configure `RESEND_API_KEY`, `CONTACT_FROM` (a verified sender) and `CONTACT_TO` (the receiving inbox) as server-side environment variables. The form accepts one optional PDF, JPEG or PNG attachment up to 4 MB. Local development defaults to the private, Git-ignored `.contact-inbox/` directory.

### Client handoff

Before directing customer enquiries to the site, confirm the public contact details and recipient inbox, then test delivery with a sample drawing. The current contact details are labelled for testing. Confirm catalogue names for products P2–P5 and the published company figures with VSPL. Replace the watermarked team photograph with a licensed copy or an approved factory photograph.
