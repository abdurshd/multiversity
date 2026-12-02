import { CircleHelp } from 'lucide-react';
import SiteResourcePage from '../components/common/SiteResourcePage';

export default function FAQPage() {
  return <SiteResourcePage namespace="pages-faq" icon={CircleHelp} questions links={{ start: '/chapters', compare: '/compare', accuracy: '/documentation', privacy: '/privacy', help: '/support' }} />;
}
