import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Mail,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import {
  buildMailtoHref,
  formatWhatsAppUrl,
  validateContactForm,
  type ContactFormErrors,
  type ContactFormValues,
} from '../utils/portfolioLogic';
import { FourPointStar } from './OrnamentIcons';

export function ContactSection() {
  const [values, setValues] = useState<ContactFormValues>({
    name: '',
    email: '',
    message: '',
  });
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submittedValues, setSubmittedValues] =
    useState<ContactFormValues | null>(null);

  const whatsappUrl = formatWhatsAppUrl(PROFILE.phone);
  const directMailtoUrl = buildMailtoHref(PROFILE.email);

  const handleChange = (
    field: keyof ContactFormValues,
    value: string
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateContactForm(values);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    setSubmittedValues({ ...values });
    setValues({ name: '', email: '', message: '' });
  };

  return (
    <section
      id="contact"
      className="py-16 sm:py-20 lg:py-24 border-b border-[#282B23]/10"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left Column: Direct Details & Quick Connect Buttons */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3 mb-3">
              <p className="text-xs font-medium tracking-[0.24em] uppercase text-[#6B705F]">
                Get In Touch
              </p>
              <FourPointStar className="w-3.5 h-3.5 text-[#B79C66]" />
            </div>

            <h2 className="font-serif-display text-3xl sm:text-4xl font-normal tracking-[0.02em] uppercase text-[#282B23]">
              Contact
            </h2>

            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#585C50]">
              Reach out directly via email, phone, or WhatsApp, or send a note
              using the inquiry form.
            </p>

            {/* Contact Info List */}
            <dl className="mt-8 space-y-5 border-y border-[#282B23]/12 py-6">
              <div>
                <dt className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#6B705F]">
                  Name
                </dt>
                <dd className="mt-1 font-serif-display text-xl text-[#282B23]">
                  {PROFILE.name}
                </dd>
              </div>

              <div>
                <dt className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#6B705F]">
                  Phone
                </dt>
                <dd className="mt-1 text-base font-medium text-[#282B23] tabular-nums">
                  <a
                    href={`tel:${PROFILE.phone}`}
                    className="hover:text-[#6F7463] transition-colors"
                  >
                    {PROFILE.phone}
                  </a>
                </dd>
              </div>

              <div>
                <dt className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#6B705F]">
                  Email
                </dt>
                <dd className="mt-1 text-base font-medium text-[#282B23] break-all">
                  <a
                    href={directMailtoUrl}
                    className="hover:text-[#6F7463] transition-colors"
                  >
                    {PROFILE.email}
                  </a>
                </dd>
              </div>
            </dl>

            {/* Direct Action Buttons */}
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={directMailtoUrl}
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#4E5344] text-[#F5F0E8] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#3B3F33] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E5344]"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>Email Me</span>
              </a>

              <a
                href={`tel:${PROFILE.phone}`}
                className="inline-flex items-center gap-2 px-5 py-3 border border-[#282B23]/25 text-[#282B23] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#EDE7DC] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E5344]"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                <span>Call Me</span>
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 border border-[#6F7463] text-[#4E5344] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#6F7463] hover:text-[#F5F0E8] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E5344]"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Right Column: Minimal Contact Form */}
          <div className="lg:col-span-7">
            <div className="bg-[#FBF8F3] border border-[#282B23]/12 p-6 sm:p-8 lg:p-10">
              {submittedValues ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="py-4"
                >
                  <div className="flex items-center gap-3 text-[#4E5344]">
                    <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
                    <h3 className="font-serif-display text-2xl sm:text-3xl text-[#282B23]">
                      Message Prepared for {PROFILE.name}
                    </h3>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[#585C50]">
                    Thank you, <span className="font-medium text-[#282B23]">{submittedValues.name}</span>.
                    Your inquiry is ready. Because this portfolio runs without a
                    mail server, you can send it directly in your email client
                    or send another message below.
                  </p>

                  <div className="mt-5 p-4 bg-[#F5F0E8] border border-[#282B23]/10 text-sm text-[#4B4F43] space-y-1.5">
                    <p>
                      <span className="text-xs uppercase tracking-[0.12em] text-[#6B705F]">
                        From:{' '}
                      </span>
                      {submittedValues.email}
                    </p>
                    <p className="whitespace-pre-line">
                      <span className="text-xs uppercase tracking-[0.12em] text-[#6B705F]">
                        Message:{' '}
                      </span>
                      {submittedValues.message}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <a
                      href={buildMailtoHref(PROFILE.email, submittedValues)}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-[#4E5344] text-[#F5F0E8] text-xs font-medium tracking-[0.16em] uppercase hover:bg-[#3B3F33] transition-colors"
                    >
                      <span>Open in Email App</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      onClick={() => setSubmittedValues(null)}
                      className="px-5 py-3 border border-[#282B23]/25 text-[#282B23] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#EDE7DC] transition-colors"
                    >
                      Send Another Message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  <div>
                    <h3 className="font-serif-display text-2xl font-normal text-[#282B23]">
                      Send a Message
                    </h3>
                    <p className="mt-1 text-xs tracking-[0.06em] text-[#6B705F]">
                      All fields are required.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium tracking-[0.14em] uppercase text-[#4B4F43] mb-2"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      value={values.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      placeholder="Your full name"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                      className="w-full px-4 py-3 bg-[#F5F0E8] border border-[#282B23]/20 text-sm text-[#282B23] placeholder:text-[#84887B] focus:outline-none focus:border-[#4E5344]"
                    />
                    {errors.name && (
                      <p
                        id="contact-name-error"
                        className="mt-1.5 text-xs text-[#9B3B2E]"
                      >
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium tracking-[0.14em] uppercase text-[#4B4F43] mb-2"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      value={values.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'contact-email-error' : undefined}
                      className="w-full px-4 py-3 bg-[#F5F0E8] border border-[#282B23]/20 text-sm text-[#282B23] placeholder:text-[#84887B] focus:outline-none focus:border-[#4E5344]"
                    />
                    {errors.email && (
                      <p
                        id="contact-email-error"
                        className="mt-1.5 text-xs text-[#9B3B2E]"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium tracking-[0.14em] uppercase text-[#4B4F43] mb-2"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      value={values.message}
                      onChange={(e) => handleChange('message', e.target.value)}
                      placeholder="Tell me about your website idea, timeline, or goals..."
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={
                        errors.message ? 'contact-message-error' : undefined
                      }
                      className="w-full px-4 py-3 bg-[#F5F0E8] border border-[#282B23]/20 text-sm text-[#282B23] placeholder:text-[#84887B] focus:outline-none focus:border-[#4E5344] resize-y"
                    />
                    {errors.message && (
                      <p
                        id="contact-message-error"
                        className="mt-1.5 text-xs text-[#9B3B2E]"
                      >
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-[#4E5344] text-[#F5F0E8] text-xs font-medium tracking-[0.16em] uppercase hover:bg-[#3B3F33] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4E5344]"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Send Message</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
