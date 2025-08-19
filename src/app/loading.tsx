"use client";

import { Section } from '@/components/ui/section';
import { Heading3, BodyLarge } from '@/components/ui/typography';
import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <Section className="min-h-[70vh] flex flex-col items-center justify-center bg-background">
      <Skeleton className="h-16 w-16 rounded-full mb-4 bg-primary/20 animate-spin" />
      <Heading3 className="text-primary mb-2">Loading...</Heading3>
      <BodyLarge className="text-muted-foreground">Please wait while we prepare your experience.</BodyLarge>
    </Section>
  );
}
