import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import ContactForm from "../../ContactForm";

export const instant = false;

export default async function ContactPage() {
  await connection();

  const supabase = await createClient();

  const { data: settingsData } = await supabase
    .from("site_settings")
    .select("*");

  const settings = (settingsData || []).reduce(
    (acc, item) => {
      acc[item.key] = item.value;
      return acc;
    },
    {} as Record<string, string>,
  );

  const email = settings.contact_email || "";

  return (
    <main>
      <section className="contact-modern section" id="contact">
        <div className="container">
          <div className="contact-modern-grid">
            <div className="contact-modern-info">
              <p className="hero-overline">GET IN TOUCH</p>

              <h2>
                Have an idea?
                <br />
                <span>Let's talk.</span>
              </h2>

              <p className="contact-modern-description">
                Whether you have a project in mind, want to collaborate,
                or simply want to connect, my inbox is always open.
              </p>

              <div className="contact-details">
                {email && (
                  <a href={`mailto:${email}`} className="contact-detail-item">
                    <span className="contact-detail-icon">
                      <i className="bi bi-envelope" aria-hidden="true" />
                    </span>
                    <span>
                      <small>EMAIL ME AT</small>
                      <strong>{email}</strong>
                    </span>
                    <span className="contact-detail-arrow">
                      <i className="bi bi-arrow-up-right" aria-hidden="true" />
                    </span>
                  </a>
                )}

                <div className="contact-detail-item">
                  <span className="contact-detail-icon">
                    <i className="bi bi-geo-alt" aria-hidden="true" />
                  </span>
                  <span>
                    <small>LOCATION</small>
                    <strong>Pakistan</strong>
                  </span>
                </div>
              </div>

              <div className="contact-availability">
                <span className="status-dot" />
                <span>OPEN TO NEW OPPORTUNITIES</span>
              </div>
            </div>

            <div className="contact-modern-form">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
