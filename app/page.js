import Image from "next/image";
import { ArrowUpRight, BookOpen, Globe, Instagram, MapPin, MessageCircle, Phone } from "lucide-react";
import styles from "./card.module.css";

const contacts = [
  [MessageCircle, "Order on WhatsApp", "+91 62659 96333", "https://wa.me/916265996333"],
  [Phone, "Call us", "+91 62659 96333", "tel:+916265996333"],
  [Globe, "Visit our website", "www.nimadzayka.com", "https://www.nimadzayka.com"],
  [BookOpen, "View Brochure", "4 pages · PDF", "/nimad-zayka-brochure.pdf"],
  [Instagram, "Follow on Instagram", "@nimadzayka.in", "https://www.instagram.com/nimadzayka.in"],
  [MapPin, "Find us on Google Maps", "Rajpur, Madhya Pradesh", "https://www.google.com/maps/search/?api=1&query=Nimad+Zayka+Spices+Rajpur+Barwani+Madhya+Pradesh+451447"],
];

export default function Home() {
  return (
    <main className={styles.page}>
      <section className={styles.card} aria-label="Nimad Zayka Spices">
        <header className={styles.brand}>
          <div className={styles.identity}>
            <h1>
              <Image src="/nimad-zayka.jpeg" alt="Nimad Zayka Spices, since 1990" width={1024} height={1024} priority unoptimized />
            </h1>
            <Image src="/nimad.jpeg" alt="मध्य प्रदेश, निमाड़ से प्राप्त" width={1024} height={798} priority unoptimized />
          </div>
          <div className={styles.range}>
            <Image className={styles.haldi} src="/haldi.jpeg" alt="Pure Haldi Powder" width={1080} height={1350} priority />
            <Image className={styles.bati} src="/bati.jpeg" alt="Dal Bati Masala" width={1402} height={1122} priority />
            <Image className={styles.mirchi} src="/mirchi.jpeg" alt="Lal Mirch Powder" width={1080} height={1350} priority />
            <Image className={styles.khada} src="/khada.jpg" alt="Khada Masala" width={500} height={500} priority />
          </div>
        </header>
        <nav aria-label="Contact Nimad Zayka">
          {contacts.map(([Icon, label, detail, href]) => (
            <a key={href} href={href}>
              <Icon size={23} strokeWidth={1.8} aria-hidden />
              <span>{label}<small>{detail}</small></span>
              <ArrowUpRight size={19} aria-hidden />
            </a>
          ))}
        </nav>
      </section>
    </main>
  );
}

