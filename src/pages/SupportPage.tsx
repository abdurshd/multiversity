import { LifeBuoy } from 'lucide-react';
import SiteResourcePage from '../components/common/SiteResourcePage';

export default function SupportPage() {
  return <SiteResourcePage namespace="pages-support" icon={LifeBuoy} links={{ help: '/faq', report: 'https://github.com/abdurshd/multiversity/issues', privacy: '/privacy' }} />;
}
