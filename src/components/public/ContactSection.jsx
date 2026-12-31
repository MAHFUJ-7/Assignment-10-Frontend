"use client";

import { useState } from "react";
import { Clock, Headphones, Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";

const INITIAL_FORM = { name: "", email: "", subject: "", message: "" };

const CONTACT_CARDS = [
  {
    icon: Phone,
    label: "Call our helpline",
    value: "+880 1712-345678",
    href: "tel:+8801712345678",
    note: "Sat–Thu, 9:00 AM – 9:00 PM",
  },
  {
    icon: Mail,
    label: "Email us anytime",
    value: "hello@hemora.org",
    href: "mailto:hello@hemora.org",
    note: "We reply within one working day",
  },
  {
    icon: MapPin,
    label: "Visit the office",
    value: "House 27, Road 5, Dhanmondi, Dhaka",
    note: "By appointment only",
  },
  {
    icon: Clock,
    label: "Emergency blood desk",
    value: "16263 (hotline) · 999 (national)",
    note: "Around-the-clock support",
  },
];

export default function ContactSection() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (form.message.trim().length < 10) {
      next.message = "Please share a little more detail (at least 10 characters).";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const data = await apiFetch("/api/contact", {
        method: "POST",
        body: JSON.stringify(form),
      });
      toast.success(data.message || "Message sent! We'll get back to you soon.");
      setForm(INITIAL_FORM);
      setErrors({});
    } catch (error) {
      toast.error(error.message || "Could not send your message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="relative overflow-hidden bg-[#f5ece4] py-20">
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-coral/10 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8">
        <div>
          <span className="eyebrow">
            <Headphones className="h-3.5 w-3.5" />
            Contact Hemora
          </span>
          <h2 className="section-title mt-4 text-4xl sm:text-[2.75rem]">
            Questions, partnerships or a request that needs a push?
          </h2>
          <p className="section-copy mt-5 max-w-lg">
            Whether you&apos;re a hospital coordinating an urgent need, a volunteer planning a
            blood camp, or simply curious about donating — our team is one message away.
          </p>

          <div className="mt-9 grid gap-4 sm:grid-cols-2">
            {CONTACT_CARDS.map((card) => {
              const Icon = card.icon;
              const content = (
                <>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-wine text-[#fff7f1]">
                    <Icon className="h-[1.125rem] w-[1.125rem]" />
                  </span>
                  <p className="mt-3 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-coral">
                    {card.label}
                  </p>
                  <p className="mt-1 text-sm font-bold leading-snug text-ink">{card.value}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{card.note}</p>
                </>
              );
              return card.href ? (
                <a
                  key={card.label}
                  href={card.href}
                  className="card-surface block p-4 transition hover:-translate-y-0.5 hover:border-coral/30"
                >
                  {content}
                </a>
              ) : (
                <div key={card.label} className="card-surface p-4">
                  {content}
                </div>
              );
            })}
          </div>
        </div>

        <div className="card-surface relative overflow-hidden p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-coral-soft" />
          <div className="relative">
            <h3 className="font-display text-3xl font-semibold text-ink">Send us a message</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Fill in the form and our support desk will get back to you.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="field-label">
                    Full name
                  </label>
                  <input
                    id="contact-name"
                    value={form.name}
                    onChange={(event) => updateField("name", event.target.value)}
                    placeholder="e.g. Farhana Akter"
                    className="field-input"
                    autoComplete="name"
                  />
                  {errors.name && <p className="field-error">{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor="contact-email" className="field-label">
                    Email address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={form.email}
                    onChange={(event) => updateField("email", event.target.value)}
                    placeholder="you@example.com"
                    className="field-input"
                    autoComplete="email"
                  />
                  {errors.email && <p className="field-error">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="field-label">
                  Subject <span className="font-normal text-muted-foreground">(optional)</span>
                </label>
                <input
                  id="contact-subject"
                  value={form.subject}
                  onChange={(event) => updateField("subject", event.target.value)}
                  placeholder="What is this about?"
                  className="field-input"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="field-label">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  value={form.message}
                  onChange={(event) => updateField("message", event.target.value)}
                  placeholder="Tell us how we can help…"
                  className="field-input min-h-[128px]"
                />
                {errors.message && <p className="field-error">{errors.message}</p>}
              </div>

              <Button type="submit" size="lg" disabled={submitting} className="w-full sm:w-auto">
                <Send className="h-4 w-4" />
                {submitting ? "Sending…" : "Send message"}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
