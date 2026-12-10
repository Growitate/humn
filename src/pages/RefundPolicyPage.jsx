import { REFUND_POLICY_CONTENT } from '../data/content';
import LegalPageLayout from '../components/LegalPageLayout';

export default function RefundPolicyPage() {
  return (
    <LegalPageLayout
      content={REFUND_POLICY_CONTENT}
      seoDescription="HUMN Return & Exchange Policy — 7-day size exchanges for unused items with tags, 48-hour reporting for damaged or incorrect products, and approved refunds in 5–7 business days."
    />
  );
}
