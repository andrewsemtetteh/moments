import { TERMS } from '@/components/legal/LegalDocs';
import { LegalPage } from '@/components/site/LegalPage';

export default function TermsWebPage() {
  return <LegalPage title="Terms of Service" text={TERMS} />;
}
