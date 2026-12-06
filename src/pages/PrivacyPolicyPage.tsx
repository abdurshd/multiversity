import { Shield } from 'lucide-react';
import SiteResourcePage from '../components/common/SiteResourcePage';

export default function PrivacyPolicyPage() {
  return <SiteResourcePage namespace="pages-privacy-policy" icon={Shield} links={{ hosting: 'https://www.netlify.com/privacy/', feedback: 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement' }} />;
}
