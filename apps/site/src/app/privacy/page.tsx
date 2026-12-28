import type { Metadata } from 'next';
import { DraftLegalPage } from '../../components/legal/DraftLegalPage';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How SQL2.AI handles information collected on sql2.ai.',
  robots: { index: false, follow: true },
};

// DRAFT pending review by counsel (Jerry). Facts come from the site's code; every <mark> is unconfirmed.
export default function PrivacyPage(): JSX.Element {
  return (
    <DraftLegalPage title="Privacy Policy">
      <p>
        This policy describes how <mark>ServiceVisionAI, LLC, doing business as ServiceVision</mark> (&ldquo;SQL2.AI,&rdquo;
        &ldquo;we&rdquo;) handles information collected through the website sql2.ai. <mark>The SQL2.AI application and
        its handling of database connections and customer data will be covered by a separate policy.</mark>
      </p>

      <h2>Information we collect</h2>
      <ul>
        <li>
          <strong>Contact form.</strong> <mark>When you submit the contact form, we receive your name, email address,
          subject, message and area of interest, and your company if you provide it.</mark>
        </li>
        <li>
          <strong>Email.</strong> If you email us directly, we receive the contents of your message and your email address.
        </li>
        <li>
          <strong>Technical logs.</strong> Our hosting and network providers process your IP address and request details
          to deliver the site. <mark>They also use it to protect the site from abuse.</mark>
        </li>
      </ul>
      <p>
        <mark>The site does not use analytics or advertising cookies.</mark>
      </p>

      <h2>How we use it</h2>
      <p>
        <mark>We use contact information to reply to your inquiry. We use logs to keep the site working and secure.</mark>{' '}
        <mark>We do not sell personal information.</mark>
      </p>

      <h2>Service providers</h2>
      <p>
        <mark>We share information with service providers only as needed to run the site:</mark>
      </p>
      <ul>
        <li>Render, which hosts the site.</li>
        <li>Cloudflare, which provides the site&apos;s DNS and delivers its traffic.</li>
        <li>
          <mark>Microsoft 365, which hosts the email account that receives messages sent to us.</mark>
        </li>
        <li>
          <mark>Resend, which delivers contact form emails.</mark>
        </li>
      </ul>

      <h2>Retention</h2>
      <p>
        <mark>Retention periods for contact form submissions and emails to be confirmed.</mark>
      </p>

      <h2>Your choices and rights</h2>
      <p>
        <mark>You can ask us to access, correct or delete the personal information we hold about you by contacting us at
        the address below.</mark> <mark>Rights under specific state or national laws, and how we verify requests, to be confirmed by
        counsel.</mark>
      </p>

      <h2>Children</h2>
      <p>
        <mark>The site is not directed to children under 13, and we do not knowingly collect their information.</mark>
      </p>

      <h2>Changes</h2>
      <p>
        <mark>We will post any changes to this policy on this page and update the effective date.</mark>
      </p>

      <h2>Contact</h2>
      <p>
        Questions about this policy: <mark>info@servicevision.net</mark>
        <br />
        Mailing address: <mark>to be confirmed</mark>
      </p>
    </DraftLegalPage>
  );
}
