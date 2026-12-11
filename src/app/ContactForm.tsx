
"use client";

import { useRef, useState } from "react";
import { submitContactMessage } from "./contact-actions";

export default function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);

  // Form submission states
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [success, setSuccess] = useState(false);

  // Submit message through existing Supabase server action
  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setFeedback("");
    setSuccess(false);

    try {
      const result = await submitContactMessage(formData);

      if (result.success) {
        setSuccess(true);
        setFeedback(result.message || "Your message has been sent successfully.");
        formRef.current?.reset();
      } else {
        setFeedback(result.error || "Something went wrong. Please try again.");
      }
    } catch {
      setFeedback("Unable to send your message. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="contact-form-wrapper">

      {/* Simple form heading */}
      <div className="contact-form-heading">
        <h3>Send me a message</h3>
        <p>
          Share your idea or project details. I'll get back to you as soon as possible.
        </p>
      </div>

      {/* Contact form */}
      <form
        ref={formRef}
        className="contact-form"
        action={handleSubmit}
      >
        <div className="contact-form-grid">

          {/* Name field */}
          <div className="contact-field">
            <label htmlFor="contact-name">Your Name</label>
            <input
              id="contact-name"
              type="text"
              name="name"
              placeholder="Enter your full name"
              maxLength={100}
              autoComplete="name"
              required
            />
          </div>

          {/* Email field */}
          <div className="contact-field">
            <label htmlFor="contact-email">Email Address</label>
            <input
              id="contact-email"
              type="email"
              name="email"
              placeholder="you@example.com"
              maxLength={254}
              autoComplete="email"
              required
            />
          </div>

          {/* Subject field */}
          <div className="contact-field full-width">
            <label htmlFor="contact-subject">Subject</label>
            <input
              id="contact-subject"
              type="text"
              name="subject"
              placeholder="What would you like to discuss?"
              maxLength={200}
              required
            />
          </div>

          {/* Message field */}
          <div className="contact-field full-width">
            <label htmlFor="contact-message">Message</label>
            <textarea
              id="contact-message"
              name="message"
              rows={5}
              placeholder="Write your message here..."
              maxLength={5000}
              required
            />
          </div>
        </div>

        {/* Success and error feedback */}
        {feedback && (
          <div
            className={`contact-feedback ${success ? "success" : "error"}`}
            role="status"
          >
            {feedback}
          </div>
        )}

        {/* Submit button */}
        <button
          type="submit"
          className="button button-primary contact-submit"
          disabled={loading}
        >
          {loading ? "Sending..." : "Send Message"}
          {!loading && <span aria-hidden="true"> ↗</span>}
        </button>
      </form>
    </div>
  );
}
