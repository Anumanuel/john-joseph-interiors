import { useRef, useState } from 'react';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import Picture from './Picture.jsx';
import { WhatsAppIcon } from './Icons.jsx';
import { siteConfig, telHref, mailHref, whatsappHref, locationFull } from '../data/siteConfig.js';
import { services } from '../data/services.js';

const SERVICE_OPTIONS = [...services.map((s) => s.title), 'Something else'];
const EMPTY = { name: '', phone: '', service: '', message: '' };

function validate(v) {
  const e = {};
  if (v.name.trim().length < 2) e.name = 'Please enter your name.';
  const digits = v.phone.replace(/[^\d]/g, '');
  if (!v.phone.trim()) e.phone = 'Please enter a phone number.';
  else if (!/^[+\d][\d\s()-]*$/.test(v.phone.trim()) || digits.length < 10 || digits.length > 15)
    e.phone = 'Please enter a valid phone number (10–15 digits).';
  if (!v.service) e.service = 'Please choose the type of work.';
  if (v.message.trim().length < 10) e.message = 'Please add a few words about your project (at least 10 characters).';
  return e;
}

const composeText = (v) =>
  [
    'Hello John, I’d like to discuss a project.',
    '',
    `Name: ${v.name.trim()}`,
    `Phone: ${v.phone.trim()}`,
    `Service: ${v.service}`,
    '',
    v.message.trim(),
  ].join('\n');

export default function Contact() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: 'idle', message: '' });
  const formRef = useRef(null);
  const useEndpoint = Boolean(siteConfig.form.endpoint);

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const check = () => {
    const e = validate(values);
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) {
      formRef.current.querySelector(`[name="${first}"]`)?.focus();
      setStatus({ type: 'error', message: 'Please check the highlighted fields.' });
      return false;
    }
    return true;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!check()) return;

    if (useEndpoint) {
      setStatus({ type: 'sending', message: 'Sending your enquiry…' });
      try {
        const res = await fetch(siteConfig.form.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ ...values, _subject: `Website enquiry — ${values.service}` }),
        });
        if (!res.ok) throw new Error(String(res.status));
        setStatus({ type: 'success', message: 'Thank you — your enquiry has been received. John will get back to you soon.' });
        setValues(EMPTY);
      } catch {
        setStatus({
          type: 'error',
          message: 'Sorry, the enquiry could not be sent. Please try WhatsApp, call or email instead.',
        });
      }
      return;
    }

    // No form backend configured: hand the enquiry over to WhatsApp.
    const url = whatsappHref(composeText(values));
    // (A 'noopener' feature string makes window.open return null, so detach manually.)
    const win = window.open(url, '_blank');
    if (win) win.opener = null;
    setStatus({
      type: 'handoff',
      message: win
        ? 'WhatsApp has opened with your enquiry ready. Press send there to deliver it — nothing is sent from this page.'
        : 'Your browser blocked the new tab. Use the link below to open WhatsApp with your enquiry ready.',
      href: win ? undefined : url,
    });
  };

  const onEmail = (e) => {
    e.preventDefault();
    if (!check()) return;
    window.location.href = mailHref(`Project enquiry — ${values.service}`, composeText(values));
    setStatus({
      type: 'handoff',
      message: 'Your email app should open with the enquiry filled in. Press send there to deliver it.',
    });
  };

  const field = (name) => ({
    id: `f-${name}`,
    name,
    value: values[name],
    onChange: set(name),
    'aria-invalid': errors[name] ? 'true' : undefined,
    'aria-describedby': errors[name] ? `f-${name}-err` : undefined,
  });

  return (
    <section className="contact section" id="contact" tabIndex={-1} aria-labelledby="contact-title">
      <div className="contact__bg" aria-hidden="true">
        <Picture slug="stock-moody-interior-warm-cove-lighting" alt="" sizes="(min-width: 1024px) 45vw, 100vw" imgClassName="contact__bg-img" />
      </div>
      <div className="container">
        <div className="contact__head">
          <p className="label" data-reveal="up">
            <span className="label__rule" aria-hidden="true" />
            Contact
          </p>
          <h2 className="contact__title" id="contact-title" data-split>
            Have a space in mind? Let’s create something <em>beautiful.</em>
          </h2>
        </div>

        <div className="contact__grid">
          <div className="contact__info">
            <p className="lead" data-reveal="up">
              Have an interior, ceiling or decorative project in mind? Get in touch and let’s discuss your ideas.
            </p>
            <ul className="contact__list">
              <li data-reveal="up">
                <span className="contact__k">
                  <Phone size={16} strokeWidth={1.5} aria-hidden="true" /> Phone
                </span>
                <a href={telHref} className="contact__v">
                  {siteConfig.phone.display}
                </a>
              </li>
              <li data-reveal="up">
                <span className="contact__k">
                  <Mail size={16} strokeWidth={1.5} aria-hidden="true" /> Email
                </span>
                <a href={`mailto:${siteConfig.email}`} className="contact__v contact__v--email">
                  {siteConfig.email}
                </a>
              </li>
              <li data-reveal="up">
                <span className="contact__k">
                  <MapPin size={16} strokeWidth={1.5} aria-hidden="true" /> Based in
                </span>
                <span className="contact__v contact__v--plain">
                  {siteConfig.name}
                  <br />
                  {locationFull}
                </span>
              </li>
            </ul>
            <div className="contact__ctas" data-reveal="up">
              <a href={mailHref()} className="btn btn--light" data-magnetic>
                <span>Get in Touch</span>
                <span className="btn__icon" aria-hidden="true">
                  <ArrowUpRight size={16} strokeWidth={1.6} />
                </span>
              </a>
              <a href={whatsappHref()} className="btn btn--outline" target="_blank" rel="noopener noreferrer" data-magnetic>
                <WhatsAppIcon size={17} />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          <form className="form" ref={formRef} onSubmit={onSubmit} noValidate data-reveal="up" aria-labelledby="form-title">
            <div className="form__head">
              <h3 className="form__title" id="form-title">
                Send an enquiry
              </h3>
              <p className="form__sub">
                {useEndpoint ? 'All fields are required.' : 'All fields are required. Your message opens in WhatsApp, ready to send.'}
              </p>
            </div>

            <div className={`form__field${errors.name ? ' has-error' : ''}`}>
              <label htmlFor="f-name">Name</label>
              <input type="text" autoComplete="name" placeholder="Your full name" {...field('name')} />
              {errors.name && (
                <p className="form__error" id="f-name-err">
                  {errors.name}
                </p>
              )}
            </div>

            <div className={`form__field${errors.phone ? ' has-error' : ''}`}>
              <label htmlFor="f-phone">Phone</label>
              <input type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 …" {...field('phone')} />
              {errors.phone && (
                <p className="form__error" id="f-phone-err">
                  {errors.phone}
                </p>
              )}
            </div>

            <div className={`form__field form__field--full${errors.service ? ' has-error' : ''}`}>
              <label htmlFor="f-service">Type of work</label>
              <div className="form__select">
                <select {...field('service')}>
                  <option value="" disabled>
                    Choose a service
                  </option>
                  {SERVICE_OPTIONS.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </div>
              {errors.service && (
                <p className="form__error" id="f-service-err">
                  {errors.service}
                </p>
              )}
            </div>

            <div className={`form__field form__field--full${errors.message ? ' has-error' : ''}`}>
              <label htmlFor="f-message">Message</label>
              <textarea rows={4} placeholder="Tell me about the space and what you have in mind" {...field('message')} />
              {errors.message && (
                <p className="form__error" id="f-message-err">
                  {errors.message}
                </p>
              )}
            </div>

            <div className="form__actions">
              <button type="submit" className="btn btn--accent" disabled={status.type === 'sending'}>
                {!useEndpoint && <WhatsAppIcon size={17} />}
                <span>{useEndpoint ? 'Send enquiry' : 'Send via WhatsApp'}</span>
              </button>
              <button type="button" className="text-btn" onClick={onEmail}>
                or send by email
              </button>
            </div>

            <div className={`form__status form__status--${status.type}`} role="status" aria-live="polite">
              {status.message}
              {status.href && (
                <>
                  {' '}
                  <a href={status.href} target="_blank" rel="noopener noreferrer">
                    Open WhatsApp
                  </a>
                </>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
