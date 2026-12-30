"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import ActionButton from "../ActionButton";
import { contact } from "../contact";
import { products } from "../products/catalog";
import { fileError, formats } from "./upload";
import styles from "./contact.module.css";

export default function Contact({
  preview = false,
  enquiry = false,
}: {
  preview?: boolean;
  enquiry?: boolean;
}) {
  const [mapReady, setMapReady] = useState(false);
  const [reveal, setReveal] = useState(false);
  useEffect(() => {
    if (preview || reveal) return;
    // Keep the form accessible if the external map is slow or blocked.
    const timer = window.setTimeout(() => setReveal(true), 180);
    return () => window.clearTimeout(timer);
  }, [preview, reveal]);
  const upload = useRef<HTMLInputElement>(null);
  const [filename, setFilename] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        body: new FormData(form),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || "Please try again or email us directly.");
        return;
      }
      setNotice(
        result.local
          ? "Saved for local testing. No email was sent."
          : "Thank you. Your enquiry has been submitted.",
      );
      form.reset();
      setFilename("");
    } catch {
      setError(
        "We couldn’t submit your enquiry. Please try again or email us directly.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className={styles.page} data-reveal={reveal} data-form={enquiry}>
      <aside className={styles.map} aria-label="Factory location">
        {!mapReady && (
          <a
            href={contact.map}
            target="_blank"
            rel="noreferrer"
            className={styles.mapLink}
          >
            Masat, Silvassa ↗
          </a>
        )}
        {!preview && (
          <iframe
            title="Vardhman Sintered Products in Masat, Silvassa"
            src={contact.embed}
            data-ready={mapReady}
            onLoad={() => {
              setMapReady(true);
              setReveal(true);
            }}
            loading="eager"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        )}
      </aside>
      <div className={styles.body}>
        <section className={styles.office}>
          <h1>Central Office</h1>
          <dl>
            <div>
              <dt>Tel</dt>
              <dd>
                <a href={`tel:${contact.phone.replaceAll(" ", "")}`}>
                  {contact.phone}
                  <small className="testing-note">(for testing)</small>
                </a>
                <a
                  className={styles.chat}
                  href={contact.whatsapp}
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp ↗
                </a>
              </dd>
            </div>
            <div>
              <dt>Mail</dt>
              <dd>
                <a href={`mailto:${contact.email}`}>
                  {contact.email}
                  <small className="testing-note">(for testing)</small>
                </a>
              </dd>
            </div>
            <div>
              <dt>Address</dt>
              <dd>
                <address>
                  Vardhman Sintered Products
                  <br />
                  Survey No. 59/9, Village Masat
                  <br />
                  Silvassa–Khanvel Road, near Ador Welding
                  <br />
                  Silvassa, Dadra and Nagar Haveli
                  <br />
                  India 396230
                </address>
                <a
                  className={styles.directions}
                  href={contact.map}
                  target="_blank"
                  rel="noreferrer"
                >
                  Get directions ↗
                </a>
              </dd>
            </div>
          </dl>
        </section>
        <section
          id={preview ? undefined : "enquiry"}
          className={styles.enquiry}
        >
          <h2>Drop us a line</h2>
          <form onSubmit={submit} aria-busy={busy}>
            <label>
              Name
              <input
                required
                name="name"
                autoComplete="name"
                maxLength={100}
                pattern=".*\S.*"
              />
            </label>
            <label>
              Email
              <input
                required
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
              />
            </label>
            <label>
              Product
              <select name="product" required defaultValue="">
                <option value="" disabled>
                  Select a product
                </option>
                {products.map((p) => (
                  <option key={p.file}>{p.name}</option>
                ))}
                <option>Structural parts</option>
                <option>Other or custom part</option>
              </select>
            </label>
            <label>
              Message
              <textarea
                required
                name="message"
                rows={4}
                maxLength={3000}
                placeholder="How can we help? Include dimensions, material and quantity."
              />
            </label>
            <div className={styles.upload}>
              <label>
                Drawing or specification <small>(optional)</small>
                <span className={styles.file}>
                  <input
                    ref={upload}
                    type="file"
                    accept={formats}
                    name="drawing"
                    onChange={(e) => {
                      const file = e.currentTarget.files?.[0];
                      const problem = file ? fileError(file) : "";
                      setNotice("");
                      setError(problem);
                      if (problem) e.currentTarget.value = "";
                      setFilename(problem ? "" : file?.name || "");
                    }}
                  />
                  <span aria-hidden="true">↑</span>
                  {filename || "Choose a file"}
                </span>
              </label>
              <small>PDF, JPG or PNG · Up to 4 MB</small>
              {filename && (
                <button
                  type="button"
                  onClick={() => {
                    if (upload.current) upload.current.value = "";
                    setFilename("");
                  }}
                >
                  Remove file
                </button>
              )}
            </div>
            {error && <p role="alert">{error}</p>}
            <ActionButton type="submit" disabled={busy}>
              {busy ? "Sending…" : "Send enquiry"}
            </ActionButton>
            <p role="status">{notice}</p>
          </form>
        </section>
      </div>
    </article>
  );
}
