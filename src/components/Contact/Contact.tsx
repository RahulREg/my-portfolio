import ContactForm from "../ContactForm/ContactForm";
import { useDocumentTitle, SITE_NAME } from "../../hooks/useDocumentTitle";
import styles from "./Contact.module.css";
import { socialLinks } from "../../data/socialLinks";

const EMAIL = "rahulram00925@gmail.com";

export default function Contact() {
  useDocumentTitle(`Contact | ${SITE_NAME}`);
  return (
    <section className={styles.page}>
      <h1>Contact</h1>
      <p className={styles.intro}>
        Have a role, project, or question in mind? Send a message below, or
        email me directly at <a href={`mailto:${EMAIL}`}>{EMAIL}</a>. You can
        also find me on{" "}
        {socialLinks.map((link, i) => (
          <span key={link.href}>
            {i > 0 && " and "}
            <a href={link.href} target="_blank" rel="noreferrer">
              {link.label}
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </span>
        ))}
        .
      </p>
      <ContactForm />
    </section>
  );
}