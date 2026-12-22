import { ContactTopics } from "./ContactTopics";

export function ContactSection() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="section-surface-contrast scroll-mt-16 py-16 md:py-20"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 id="contact-title" className="section-title mb-4">
          Get In Touch
        </h2>
        <p className="text-lg text-muted">I’d love to hear from you.</p>
        <ContactTopics />
      </div>
    </section>
  );
}
