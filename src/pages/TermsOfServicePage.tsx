import { FileText } from 'lucide-react';
import SiteResourcePage from '../components/common/SiteResourcePage';

export default function TermsOfServicePage() {
  return <SiteResourcePage namespace="pages-terms-of-service" icon={FileText} links={{ help: '/support' }} />;
}
