import { PRIVACY_POLICY_CONTENT } from '../data/content';
import LegalPageLayout from '../components/LegalPageLayout';

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      content={PRIVACY_POLICY_CONTENT}
      seoDescription="HUMN Privacy Policy — How HUMN handles contact, order, and delivery information responsibly."
    />
  );
}
