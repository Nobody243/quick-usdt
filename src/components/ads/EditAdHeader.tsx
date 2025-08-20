import Link from 'next/link';

interface EditAdHeaderProps {
  adId?: string;
}

export default function EditAdHeader({ adId }: EditAdHeaderProps) {
  return (
    <div className="mb-8">
      <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground">
        ← Back to Dashboard
      </Link>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
        {adId ? 'Edit Ad' : 'Create Ad'}
      </h1>
      <p className="mt-2 text-lg text-muted-foreground">
        {adId ? 'Update your trading advertisement' : 'Create your trading advertisement'}
      </p>
    </div>
  );
}
