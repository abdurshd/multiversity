import { BookOpen } from 'lucide-react';
import SiteResourcePage from '../components/common/SiteResourcePage';

export default function DocumentationPage() {
  return <SiteResourcePage namespace="pages-documentation" icon={BookOpen} links={{ play: '/chapters', compare: '/compare', feedback: '/support' }} />;
}
