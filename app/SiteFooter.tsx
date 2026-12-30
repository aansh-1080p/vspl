import { Logo } from "./Hero";
import PageLink, { titles, type Route } from "./PageLink";
import { contact } from "./contact";
import styles from "./siteFooter.module.css";

const phone = "tel:" + contact.phone.replaceAll(" ", "");
const email = "mailto:" + contact.email;
const shortcuts = [
  {
    href: phone,
    label: "Call VSPL",
    path: "M6 3H3v3c0 8 7 15 15 15h3v-5l-5-2-2 2a14 14 0 0 1-6-6l2-2-2-5Z",
  },
  { href: email, label: "Email VSPL", path: "M2 5h20v14H2z M2 6l10 8L22 6" },
  {
    href: contact.map,
    label: "Find VSPL on Google Maps",
    path: "M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
  },
];

export default function SiteFooter() {
  return (
    <footer className={styles.footer} aria-label="Vardhman Sintered Products">
      <div className={styles.columns}>
        <div className={styles.brand}>
          <PageLink href="/">
            <Logo />
          </PageLink>
          <div className={styles.shortcuts}>
            {shortcuts.map(({ href, label, path }) => (
              <a key={href} href={href} aria-label={label}>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                >
                  <path d={path} />
                </svg>
              </a>
            ))}
          </div>
        </div>
        <nav className={styles.column} aria-label="Footer navigation">
          <h2>Explore</h2>
          {(Object.keys(titles) as Route[]).map((route) => (
            <PageLink key={route} href={route}>
              {titles[route]}
            </PageLink>
          ))}
        </nav>
        <div className={styles.column}>
          <h2>Main office</h2>
          <address>
            Survey No. 59/9, Masat
            <br />
            Silvassa–Khanvel Road
            <br />
            Near Ador Welding
            <br />
            Silvassa, India 396230
          </address>
          <a href={contact.map}>Get directions ↗</a>
        </div>
        <div className={styles.column}>
          <h2>Contact</h2>
          <a href={contact.whatsapp}>WhatsApp ↗</a>
          <a href={email}>
            {contact.email}
            <small className="testing-note">(for testing)</small>
          </a>
          <a href={phone}>
            {contact.phone}
            <small className="testing-note">(for testing)</small>
          </a>
        </div>
      </div>
      <div className={styles.credit}>
        <span>© {new Date().getFullYear()} Vardhman Sintered Products</span>
        <span>Made by Ansh</span>
      </div>
    </footer>
  );
}
