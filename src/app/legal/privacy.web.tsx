import { PRIVACY } from '@/components/legal/LegalDocs';
import { LegalPage } from '@/components/site/LegalPage';

export default function PrivacyWebPage() {
  return <LegalPage title="Privacy Policy" text={PRIVACY} />;
}
