"use client";

import { AuthForm } from "@/components/ui/auth-form";
import { Toaster } from "@/components/ui/toaster";

export default function AuthPage() {
  return (
    <>
      <AuthForm />
      <Toaster />
    </>
  );
}
