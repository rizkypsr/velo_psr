"use client"

import { signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"

interface LogoutButtonProps {
  className?: string
}

export function LogoutButton({ className }: LogoutButtonProps) {
  return (
    <Button
      onClick={() => signOut()}
      className={className}
      variant="outline"
    >
      Sign out
    </Button>
  )
}