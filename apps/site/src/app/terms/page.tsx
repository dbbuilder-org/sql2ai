import type { Metadata } from 'next';
import Link from 'next/link';
import { DraftLegalPage } from '../../components/legal/DraftLegalPage';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Terms for using sql2.ai.',
  robots: { index: false, follow: true },
};

// DRAFT pending review by counsel (Jerry). Every <mark> is unconfirmed.
export default function TermsPage(): JSX.Element {
  return (
    <DraftLegalPage title="Terms of Service">
      <p>
        These terms cover your use of the website sql2.ai (the &ldquo;site&rdquo;), operated by{' '}
        <mark>ServiceVisionAI, LLC, doing business as ServiceVision</mark> (&ldquo;SQL2.AI,&rdquo; &ldquo;we&rdquo;).{' '}
        <mark>By using the site, you agree to them.</mark>
      </p>

      <h2>The site is information, not a subscription</h2>
      <p>
        The site describes the SQL2.AI software and our consulting services. <mark>Use of the SQL2.AI application,
        subscriptions and consulting services are governed by separate terms or a written agreement, to be written.</mark>
      </p>

      <h2>Content</h2>
      <p>
        The site&apos;s content, including code examples, is provided for general information. Review any generated or
        example SQL before running it against your databases. <mark>The content is owned by or licensed to SQL2.AI;
        ownership wording to be confirmed.</mark>
      </p>

      <h2>Acceptable use</h2>
      <p>
        <mark>Don&apos;t misuse the site: don&apos;t interfere with its operation, try to gain unauthorized access, or
        submit false or harmful information through its forms.</mark>
      </p>

      <h2>Links to other sites</h2>
      <p>
        <mark>The site links to other sites. Those sites have their own terms.</mark>
      </p>

      <h2>Disclaimers and limitation of liability</h2>
      <p>
        <mark>Warranty disclaimer and limitation of liability wording to be provided by counsel.</mark>
      </p>

      <h2>Governing law</h2>
      <p>
        <mark>Governing law and venue to be confirmed by counsel.</mark>
      </p>

      <h2>Privacy</h2>
      <p>
        Our <Link href="/privacy/">Privacy Policy</Link> explains how we handle information collected through the site.
      </p>

      <h2>Changes</h2>
      <p>
        <mark>We may update these terms by posting a new version on this page with a new effective date.</mark>
      </p>

      <h2>Contact</h2>
      <p>
        <mark>info@servicevision.net</mark>
      </p>
    </DraftLegalPage>
  );
}
