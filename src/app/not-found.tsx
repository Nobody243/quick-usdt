"use client";

import { Section } from '@/components/ui/section';
import { Heading1, BodyLarge } from '@/components/ui/typography';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function NotFound() {
  return (
    <Section className="min-h-[70vh] flex flex-col items-center justify-center bg-background">
      <Heading1 className="text-destructive mb-2">404</Heading1>
      <BodyLarge className="mb-6 text-muted-foreground">This page could not be found.</BodyLarge>
      <Button asChild variant="default" size="lg">
        <Link href="/">Go Home</Link>
      </Button>
    </Section>
  );
}
