import { Accessibility } from 'lucide-react';
import SiteResourcePage from '../components/common/SiteResourcePage';

export default function AccessibilityPage() {
  return <SiteResourcePage namespace="pages-accessibility" icon={Accessibility} links={{ report: '/support' }} />;
}
