import { ReactNode } from 'react';

interface AuthLayoutProps {
  marketingContent: ReactNode;
  formContent: ReactNode;
}

export default function AuthLayout({ marketingContent, formContent }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <div className="flex min-h-screen">
        {/* Marketing Content - Left Side */}
        <div className="hidden lg:flex lg:w-1/2 xl:w-3/5 bg-muted/30 items-center justify-center p-8">
          {marketingContent}
        </div>

        {/* Form Content - Right Side */}
        <div className="flex w-full lg:w-1/2 xl:w-2/5 items-center justify-center p-6 sm:p-8">
          {formContent}
        </div>
      </div>
    </div>
  );
}
