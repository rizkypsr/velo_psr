"use client"

import { signIn } from "next-auth/react"
import { Button } from "@/components/ui/button"

interface LoginButtonProps {
  className?: string
}

export function LoginButton({ className }: LoginButtonProps) {
  return (
    <Button
      onClick={() => signIn("google")}
      className={className}
      variant="outline"
    >
      Sign in with Google
    </Button>
  )
}