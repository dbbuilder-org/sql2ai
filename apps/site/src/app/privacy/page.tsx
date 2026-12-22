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
          <strong>Contact form.</strong> When you submit the contact form, we receive your name, email address, subject,
          message and area of interest, and your company if you provide it.
        </li>
        <li>
          <strong>Email.</strong> If you email us directly, we receive the contents of your message and your email address.
        </li>
        <li>
          <strong>Error reports.</strong> <mark>The site uses Sentry to record errors that occur in your browser. An error
          report can include your browser and device type, the page you were on and your IP address.</mark>
        </li>
        <li>
          <strong>Technical logs.</strong> Our hosting and network providers process your IP address and request details
          to deliver the site and protect it from abuse.
        </li>
      </ul>
      <p>
        <mark>The site does not use analytics or advertising cookies.</mark>
      </p>

      <h2>How we use it</h2>
      <p>
        We use contact information to reply to your inquiry. We use error reports and logs to keep the site working and
        secure. <mark>We do not sell personal information.</mark>
      </p>

      <h2>Service providers</h2>
      <p>We share information with service providers only as needed to run the site:</p>
      <ul>
        <li>Render, which hosts the site.</li>
        <li>Cloudflare, which delivers and protects the site.</li>
        <li>Resend, which delivers contact form emails.</li>
        <li>
          <mark>Sentry, which records errors.</mark>
        </li>
      </ul>

      <h2>Retention</h2>
      <p>
        <mark>Retention periods for contact form submissions, emails and error reports to be confirmed.</mark>
      </p>

      <h2>Your choices and rights</h2>
      <p>
        You can ask us to access, correct or delete the personal information we hold about you by contacting us at the
        address below. <mark>Rights under specific state or national laws, and how we verify requests, to be confirmed by
        counsel.</mark>
      </p>

      <h2>Children</h2>
      <p>
        <mark>The site is not directed to children under 13, and we do not knowingly collect their information.</mark>
      </p>

      <h2>Changes</h2>
      <p>We will post any changes to this policy on this page and update the effective date.</p>

      <h2>Contact</h2>
      <p>
        Questions about this policy: <mark>info@servicevision.net</mark>
        <br />
        Mailing address: <mark>to be confirmed</mark>
      </p>
    </DraftLegalPage>
  );
}
