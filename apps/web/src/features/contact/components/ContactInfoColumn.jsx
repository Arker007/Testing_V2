import React from "react";
import { Icon } from "@iconify/react";
import { Badge } from "@/shared/ui";
import { ContactInfoItem } from "./ContactInfoItem";
import styles from "../styles/contact-info-cards.module.css";

const WhatsAppIcon = () => (
  <span className="shrink-0 transition-transform duration-200 group-hover:scale-110">
    <Icon icon="hugeicons:chat-01" className="w-5 h-5" />
  </span>
);

export default function ContactInfoColumn({
  c,
  addr,
  phone,
  email,
  waLink,
  copiedKey,
  handleCopy,
  mapSrc,
}) {
  if (c("show_contact_info", "1") === "0") return null;

  return (
    <div className={styles.infoCol}>
      <Badge variant="eyebrow" className="mb-3">Factory &amp; Sales Desk</Badge>
      <h2 className={styles.infoTitle}>
        {c("contact_info_title", "Reach Our Sales Team")}
      </h2>

      <p className={styles.infoIntro}>
        Our main factory and sales office is located in Ankleshwar, Gujarat. We
        process and deliver orders across India.
      </p>

      <div className={styles.infoItems}>
        <ContactInfoItem
          iconName="hugeicons:location-01"
          label="Factory Address"
          value={addr}
          copyKey="addr"
          copiedKey={copiedKey}
          handleCopy={handleCopy}
        />

        <ContactInfoItem
          iconName="hugeicons:call-ringing-01"
          label="Sales Phone"
          value={phone}
          copyKey="phone"
          copiedKey={copiedKey}
          handleCopy={handleCopy}
        />

        <ContactInfoItem
          iconName="hugeicons:mail-01"
          label="Email Address"
          value={email}
          copyKey="email"
          copiedKey={copiedKey}
          handleCopy={handleCopy}
        />

        <ContactInfoItem
          iconName="hugeicons:clock-01"
          label="Working Hours"
          value="Monday – Saturday: 9:00 AM – 6:00 PM"
        />
      </div>

      <div className={styles.directBlock}>
        <div>
          <div className={styles.directHeading}>Need an Urgent Response?</div>
          <div className={styles.directSub}>
            WhatsApp our lead engineer for technical specifications and fast quote estimates.
          </div>
        </div>
        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          className={`${styles.waButton} group flex items-center justify-center gap-2`}
        >
          <WhatsAppIcon /> Chat on WhatsApp
        </a>
      </div>

      {mapSrc && (
        <div className="mt-6 rounded-lg overflow-hidden border border-slate-100 shadow-sm h-64 relative">
          <iframe
            src={mapSrc}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="GIDC Industrial Estate, Ankleshwar"
          />
        </div>
      )}
    </div>
  );
}
