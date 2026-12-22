import type { Metadata } from 'next';
import { DraftLegalPage } from '../../components/legal/DraftLegalPage';

export const metadata: Metadata = {
  title: 'Security',
  description: 'How to report a security issue in SQL2.AI.',
  robots: { index: false, follow: true },
};

// DRAFT pending review by counsel (Jerry). Makes no claims about controls or certifications; every <mark> is unconfirmed.
export default function SecurityPage(): JSX.Element {
  return (
    <DraftLegalPage title="Security">
      <h2>Reporting a vulnerability</h2>
      <p>
        If you believe you have found a security issue in sql2.ai or the SQL2.AI software, please email{' '}
        <mark>security@servicevision.net</mark>. Include a description of the issue, the steps to reproduce it and the
        URLs or versions affected.
      </p>
      <p>
        Please don&apos;t access, change or delete data that isn&apos;t yours, and give us reasonable time to fix the issue
        before you disclose it. <mark>Acknowledgment time and any safe-harbor wording to be confirmed by counsel.</mark>
      </p>

      <h2>How we protect your data</h2>
      <p>
        <mark>A description of how SQL2.AI protects customer data and database connections is to be written and
        confirmed.</mark>
      </p>
    </DraftLegalPage>
  );
}
