import AuthLayout from '@/components/auth/AuthLayout';
import SignUpForm from '@/components/auth/SignUpForm';
import SignUpMarketingContent from '@/components/auth/SignUpMarketingContent';

export default function SignUpPage() {
  return (
    <AuthLayout 
      marketingContent={<SignUpMarketingContent />}
      formContent={<SignUpForm />}
    />
  );
}
