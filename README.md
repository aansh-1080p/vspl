# VSPL

Use Node.js 22 or 24 and npm. Run `npm ci`, then `npm run dev` and open the URL printed by Next.js.

Run `npm run typecheck` and `npm run build` to validate the site. Use `npm start` to serve the production build.

## Homepage

Trace draws the sleeve rim and measuring pointers before the VSPL oval opens onto the mixer. Selecting the current page in the menu replays the original logo reveal over that page. The intro plays on a fresh homepage visit. Selecting the logo elsewhere switches to Home without replaying it. On Home the logo returns to the first frame. Escape or Tab skips it. The reveal respects reduced-motion preferences.

- `app/Hero.tsx` wraps the scroll canvas in the opening animation.
- `app/hero.css` preserves the 230 × 98 visible oval in the supplied 274 × 140 logo file, `public/vspl.png`.
- The first mixer frame renders while the rest of the sequence preloads. Scrolling unlocks once the intro and preload are both complete.

## Navigation

- `app/Navigation.tsx` keeps the oval logo and Menu available across the mixer and About Us sections. Scroll down to hide them and back up to bring them back. On hover, the four letters roll independently inside the original mark.
- Menu lowers the current page to reveal About Us, Products and Contact Us. All three links use the same sliding transition.
- The homepage About Us button, logo and internal page links use a compact transition with rolling titles. Press Escape, tap the page preview or select the close icon to dismiss an open menu.
- `app/navigation.module.css` controls the panel height, page scale, typography and timing. The links stack on phones. Reduced motion disables the transitions.

## Editing the story

- `app/MixerScroll.tsx` defines chapter positions, copy, text timing, scroll smoothing and navigation. The 565svh section includes 465svh of travel. Increase or decrease the section height to change the pace. Wheel, touch and keyboard input interrupt chapter navigation.
- `app/useSequence.ts` maps progress to the frame index. The playhead reaches the bronze bush at 95% and holds the final frame as the About Us section enters. Scrolling back up rewinds the sequence. On phones the framing changes to keep the subject in view.
- `app/globals.css` defines typography, colors, edge masks and responsive layouts.
- `public/frames/24fps` contains all 240 WebP frames from the 1280 × 720 source. The page preloads the compressed files and decodes a sliding window of up to 19 frames plus the opening frame. The page preview shares this opening frame with the home canvas. Each canvas draw uses a single frame.

## About Us

- `app/About.tsx` and `app/about.module.css` control the scroll-linked text and portrait reveals and company facts. Both reveals show their final state for visitors who prefer reduced motion.
- The company figures and manufacturing details come from [VSPL’s About page](https://vardhmansintered.com/about-us.php). Confirm the headcount and plant area with the company before publication.
- The homepage production photo and About Us team photo are in `public/photos`. The supplied team photo is a watermarked Adobe Stock preview. Replace with approved photography before using them to identify VSPL staff or facilities.
- `app/about-us/Company.tsx` controls the principles and values sections. The animated panels become a linear reading layout with reduced motion.

## Product section

The homepage product section starts at `/#products`. Its introduction shares the About Us text animation. `app/ProductScroll.tsx` links the curved list, tick marks and photo reveal to one scroll position. Reduced motion advances one product at a time.

Edit `app/products/catalog.ts` to update the homepage and Products page together. The eight supplied photos are stored in `public/products`. The Products page uses SVG outlines specific to these images. Check the descriptive names for p2 through p5 with VSPL before publication. The shared See All Products button links to `/products`.

The Products route opens with a conveyor photograph and About Us and Enquiry shortcuts. The introduction and custom parts section use the same scroll reveal as the homepage. Hover over a product, tap it or press Enter to show its description and dim the other products. Escape closes it.

## Enquiry and site footer

The homepage ends with a meeting photograph where the Enquiry button follows the scroll to the midpoint of the photo. The shared footer lives in `app/SiteFooter.tsx` inside the navigation transition. Contact details and the Google Maps embed are in `app/contact.ts`.

## Contact Us

The menu opens `/contact-us`. On desktop, Central Office moves right as the embedded map opens on the left. Reduced motion and narrow screens use a static layout. Enquiry buttons link to `/contact-us#enquiry`, which also receives old `/enquiry` links. The displayed phone, WhatsApp and email are test contacts. Replace them in app/contact.ts and remove the testing labels before launch.

The form posts to `/api/contact`. It accepts one optional PDF, JPEG or PNG up to 4 MB. Use a Node.js deployment and configure one delivery method.

- For email, set server-only `RESEND_API_KEY` and `CONTACT_FROM` with a verified sender. Delivery defaults to the original VSPL inbox. Override it with server-only `CONTACT_TO` for test deliveries. The form sets the visitor as the reply address.
- For a private file inbox, set `CONTACT_INBOX` to a persistent writable directory outside the public site. Each JSON file includes the enquiry and any attachment as Base64. Restrict access to the inbox and set a retention policy.
- Development defaults to the ignored `.contact-inbox/` directory. Production returns an error with the direct contact email if neither method is configured.

Use HTTPS and set request limits and spam protection on the production host. Treat all incoming attachments as untrusted.
