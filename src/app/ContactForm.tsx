
"use client";

import { useRef, useState } from "react";
import { submitContactMessage } from "./contact-actions";

export default function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setFeedback("");
    setSuccess(false);

    try {
      const result = await submitContactMessage(formData);

      if (result.success) {
        setSuccess(true);
        setFeedback(result.message || "Message sent successfully!");
        formRef.current?.reset();
      } else {
        setSuccess(false);
        setFeedback(result.error || "Something went wrong.");
      }
    } catch {
      setSuccess(false);
      setFeedback("Unable to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="contact-form-wrapper">
      <div className="contact-form-heading">
        <span className="eyebrow">SEND A MESSAGE</span>
        <h3>Let's talk about your idea.</h3>
        <p>
          Have a question, project idea or collaboration opportunity?
          Send me a message.
        </p>
      </div>

      <form
        ref={formRef}
        className="contact-form"
        action={handleSubmit}
      >
        <div className="contact-form-grid">
          <div className="contact-field">
            <label htmlFor="contact-name">Full Name</label>
            <input
              id="contact-name"
              type="text"
              name="name"
              placeholder="Enter your name"
              maxLength={100}
              required
            />
          </div>

          <div className="contact-field">
            <label htmlFor="contact-email">Email Address</label>
            <input
              id="contact-email"
              type="email"
              name="email"
              placeholder="example@email.com"
              maxLength={254}
              required
            />
          </div>

          <div className="contact-field full-width">
            <label htmlFor="contact-subject">Subject</label>
            <input
              id="contact-subject"
              type="text"
              name="subject"
              placeholder="What is this about?"
              maxLength={200}
              required
            />
          </div>

          <div className="contact-field full-width">
            <label htmlFor="contact-message">Your Message</label>
            <textarea
              id="contact-message"
              name="message"
              rows={6}
              placeholder="Write your message here..."
              maxLength={5000}
              required
            />
          </div>
        </div>

        {feedback && (
          <div
            className={`contact-feedback ${
              success ? "success" : "error"
            }`}
            role="status"
          >
            {feedback}
          </div>
        )}

        <button
          type="submit"
          className="button button-primary contact-submit"
          disabled={loading}
        >
          {loading ? "Sending Message..." : "Send Message"}
          {!loading && <i className="bi bi-arrow-right ms-2" />}
        </button>
      </form>
    </div>
  );
}
