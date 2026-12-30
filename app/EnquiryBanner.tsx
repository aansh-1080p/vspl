import ActionButton from "./ActionButton";
import styles from "./enquiryBanner.module.css";

export default function EnquiryBanner() {
  return (
    <section
      id="get-in-touch"
      className={styles.banner}
      aria-label="Get in touch"
    >
      <div className={styles.travel}>
        <ActionButton href="/contact-us#enquiry">Make an enquiry</ActionButton>
      </div>
    </section>
  );
}
