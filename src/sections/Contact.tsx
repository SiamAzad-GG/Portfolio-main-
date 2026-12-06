import { Github, Linkedin, Facebook, MessageCircle } from "lucide-react";
import { useState } from "react";
import { SITE } from "@/config/site";
import { Button } from "@/components/ui/button";
const socials = [
  { name: "LinkedIn", Icon: Linkedin, url: SITE.socials.linkedin },
  { name: "GitHub", Icon: Github, url: SITE.socials.github },
  { name: "Facebook", Icon: Facebook, url: SITE.socials.facebook },
];
export function Socials() {
  return (
    <div className="socials">
      {socials.map(({ name, Icon, url }) =>
        url ? (
          <a
            key={name}
            className="button button-icon"
            href={url}
            target={name === "Facebook" ? "_self" : "_blank"}
            rel="noopener noreferrer"
            aria-label={name}
            title={name}
          >
            <Icon />
          </a>
        ) : (
          <span
            key={name}
            className="button button-icon is-disabled"
            aria-label={`${name} link coming soon`}
            title={`${name} link coming soon`}
          >
            <Icon />
          </span>
        ),
      )}
    </div>
  );
}
const quickTopics = [
  { label: "Project Inquiry", text: "Hi Siam! I'd love to discuss a project with you." },
  {
    label: "Motion & Video Edit",
    text: "Hi Siam! I'm looking for motion graphics / video editing.",
  },
  { label: "Design & Branding", text: "Hi Siam! I need help with visual design and branding." },
  {
    label: "Collaboration",
    text: "Hi Siam! Let's collaborate on an upcoming project or hackathon.",
  },
];

export function Contact() {
  const [msg, setMsg] = useState("");
  const [error, setError] = useState(false);
  const [opening, setOpening] = useState(false);

  const submit = () => {
    const clean = msg.trim();
    if (!clean) {
      setError(true);
      return;
    }
    setError(false);
    setOpening(true);
    const phone = SITE.whatsapp.replace(/\D/g, "");
    const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(clean)}`;
    const link = document.createElement("a");
    link.href = whatsappUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => setOpening(false), 1200);
  };

  return (
    <section id="contact" className="section contact">
      <div className="contact-intro">
        <span>CONTACT</span>
        <h2>Get in Touch</h2>
        <p>Have a project or idea in mind? Send me a direct message.</p>
        <Socials />
      </div>
      <div className="glass contact-card depth-surface">
        <label htmlFor="message">Your message</label>
        <div className="contact-quick-topics" role="group" aria-label="Quick message topics">
          {quickTopics.map((topic) => (
            <button
              key={topic.label}
              type="button"
              className={`contact-topic-chip ${msg === topic.text ? "is-selected" : ""}`}
              onClick={() => {
                setMsg(topic.text);
                setError(false);
              }}
            >
              {topic.label}
            </button>
          ))}
        </div>
        <textarea
          id="message"
          className={error ? "has-error" : ""}
          value={msg}
          maxLength={500}
          onChange={(e) => {
            setMsg(e.target.value);
            setError(false);
          }}
          placeholder="Write your message here..."
        />
        <div className="message-meta">
          <span>{error ? "Write a message first" : "I usually reply within a day."}</span>
          <span>{msg.length}/500</span>
        </div>
        <Button onClick={submit}>
          <MessageCircle size={17} /> {opening ? "Opening WhatsApp..." : "Contact Me on WhatsApp"}
        </Button>
      </div>
    </section>
  );
}
export function Footer() {
  return (
    <footer>
      <span>TURNING IDEAS INTO REALITY</span>
      <Socials />
      <span className="footer-right">
        <span>© {new Date().getFullYear()} Siam Azad</span>
        <a href="/admin" className="admin-quick-link" title="Admin Project Manager">
          Admin
        </a>
      </span>
    </footer>
  );
}
