import { CONTACT, SUPPORT_URL } from './content';
import { MailIcon, XLogoIcon } from './icons';

export function Contact() {
  return (
    <div className="flex items-center gap-4 text-mist">
      <a href={`https://x.com/${CONTACT.twitter}`} target="_blank" rel="noreferrer" aria-label={`@${CONTACT.twitter} on X`} className="hover:text-star-teal">
        <XLogoIcon />
      </a>
      <a href={`mailto:${CONTACT.email}`} aria-label={`Email ${CONTACT.email}`} className="hover:text-star-teal">
        <MailIcon />
      </a>
    </div>
  );
}

function Section({ title, paragraphs }: { title: string; paragraphs: string[] }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="font-term text-2xl text-snow">{title}</h3>
      {paragraphs.map((p) => (
        <p key={p.slice(0, 32)} className="text-sm leading-relaxed text-mist">
          {p}
        </p>
      ))}
    </section>
  );
}

export function MoreInfo() {
  return (
    <div className="flex animate-rise flex-col gap-6">
      <Contact />
      <p className="frame bg-void p-3 text-sm leading-relaxed text-mist">
        Having a hard time? You are not alone. Find free, confidential support in your country at{' '}
        <a href={SUPPORT_URL} target="_blank" rel="noreferrer" className="text-star-teal hover:text-snow">
          findahelpline.com
        </a>
        .
      </p>
      <Section
        title="Terms and Conditions"
        paragraphs={[
          "Strboard is intended for use by people 13 and older. If you are under the age of 13 you may not use Strboard.",
          'Strboard is an anonymous platform. When submitting content you agree to avoid identifying information such as full names, emails, phone numbers or social handles. If you come across a star containing identifying information, report it or email us and it will be removed.',
          'When submitting content you agree to avoid anything harassing, discriminating or malicious in nature. Stars that break these terms are removed.',
          'Automated posting is prohibited without explicit permission.',
        ]}
      />
      <Section
        title="Privacy Policy"
        paragraphs={[
          'Strboard does not collect personally identifiable information. There are no accounts, no tracking cookies, no advertising and no third party analytics.',
          'What is stored: the text of each star, when it was sent, and report text. To stop spam, each star also carries a short code derived from your connection that changes every day and cannot be turned back into your address. Your IP address itself is never stored.',
          'If you find content that may contain personal information, report it or email us. Once confirmed, it is removed.',
          'Information may be processed and stored outside your country. You are expected to follow any local laws that apply to how you use Strboard.',
          'Content suspected to be submitted by anyone under 13 is removed.',
        ]}
      />
    </div>
  );
}
