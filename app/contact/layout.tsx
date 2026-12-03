import type { Metadata } from 'next';
import { pageAddress } from '@/lib/site';

const contactDescription =
  'Get in touch with Sangit Shree Prakashan, Kanpur. Shop No. 116, Nagar Nigam Market, Vikas Nagar. Call, email or WhatsApp us for book enquiries and bulk orders.';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: contactDescription,
  ...pageAddress('/contact', 'Contact Us | Sangit Shree Prakashan', contactDescription),
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}