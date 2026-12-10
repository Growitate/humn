import { TERMS_CONTENT } from '../data/content';
import LegalPageLayout from '../components/LegalPageLayout';

export default function TermsPage() {
  return (
    <LegalPageLayout
      content={TERMS_CONTENT}
      seoDescription="HUMN Terms & Conditions — Plain-language website usage terms, GST-inclusive pricing, domestic Indian shipping, intellectual property, and governing law."
    />
  );
}
