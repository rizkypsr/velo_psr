"use client"

import { useSession } from "next-auth/react"
import { LoginButton } from "./LoginButton"
import { LogoutButton } from "./LogoutButton"

interface AuthButtonProps {
  className?: string
}

export function AuthButton({ className }: AuthButtonProps) {
  const { data: session, status } = useSession()

  if (status === "loading") {
    return (
      <div className={className}>
        Loading...
      </div>
    )
  }

  if (session) {
    return (
      <div className={`flex items-center gap-4 ${className}`}>
        <span className="text-sm text-gray-600">
          Welcome, {session.user?.name}
        </span>
        <LogoutButton />
      </div>
    )
  }

  return <LoginButton className={className} />
}