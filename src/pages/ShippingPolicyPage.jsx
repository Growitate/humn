import { SHIPPING_POLICY_CONTENT } from '../data/content';
import LegalPageLayout from '../components/LegalPageLayout';

export default function ShippingPolicyPage() {
  return (
    <LegalPageLayout
      content={SHIPPING_POLICY_CONTENT}
      seoDescription="HUMN Shipping Policy — Dispatch within 24–48 business hours, 3–5 business days metro delivery, 5–7 business days other locations, free above ₹999, ₹99 below ₹999."
    />
  );
}
