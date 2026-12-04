import type { Metadata } from 'next';
import { pageAddress } from '@/lib/site';

export const metadata: Metadata = {
  title: {
    default: 'All Books',
    template: '%s | Sangit Shree Prakashan',
  },
  description:
    'Browse our complete collection of 30+ Hindustani Classical Music books — instrumental, vocal, raag theory, kathak, CBSE and research titles.',
  ...pageAddress(
    '/books',
    'All Books | Sangit Shree Prakashan',
    'Browse 30+ Hindustani Classical Music books across all categories.',
  ),
};

export default function BooksLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}