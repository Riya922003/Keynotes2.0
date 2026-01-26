'use client'

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import LoginForm from "./LoginForm"
import RegisterForm from "./RegisterForm"
import TestCredentialsPopup from "./TestCredentialsPopup"

interface AuthDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function AuthDialog({ open, onOpenChange }: AuthDialogProps) {
  const [view, setView] = useState<'login' | 'register'>('login')
  const [showTestCreds, setShowTestCreds] = useState(false)
  const [testCredsToUse, setTestCredsToUse] = useState<{ email: string; password: string } | null>(null)

  // Check if user is first-time visitor
  useEffect(() => {
    const checkFirstVisit = async () => {
      // Only check when auth dialog opens
      if (!open) return

      // Check localStorage to avoid showing popup multiple times on same browser
      const hasSeenTestCreds = localStorage.getItem('hasSeenTestCreds')
      if (hasSeenTestCreds === 'true') return

      try {
        const response = await fetch('/api/visitor')
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        
        const data = await response.json()
        
        if (data.isFirstVisit) {
          // Show test credentials popup
          setShowTestCreds(true)
          // Mark as seen in localStorage
          localStorage.setItem('hasSeenTestCreds', 'true')
        }
      } catch (error) {
        console.error('Error checking first visit:', error)
        // If API fails, show test credentials popup as fallback
        // This ensures new users can still see the test credentials
        setShowTestCreds(true)
        localStorage.setItem('hasSeenTestCreds', 'true')
      }
    }

    checkFirstVisit()
  }, [open])

  // Handle auto-fill from test credentials popup
  const handleUseCreds = (email: string, password: string) => {
    setTestCredsToUse({ email, password })
  }

  return (
    <>
      {/* Test Credentials Popup for First-Time Visitors */}
      <TestCredentialsPopup 
        open={showTestCreds}
        onOpenChange={setShowTestCreds}
        onUseCreds={handleUseCreds}
      />

      {/* Main Auth Dialog */}
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {view === 'login' ? 'Welcome Back' : 'Create Account'}
            </DialogTitle>
            <DialogDescription>
              {view === 'login' 
                ? 'Sign in to your account to continue.'
                : 'Create a new account to get started.'
              }
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            {view === 'login' ? (
              <LoginForm defaultCredentials={testCredsToUse} />
            ) : (
              <RegisterForm />
            )}
          </div>
          
          <DialogFooter className="flex-col space-y-2">
            <button
              type="button"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              onClick={() => setView(view === 'login' ? 'register' : 'login')}
            >
              {view === 'login' 
                ? "Don't have an account? Sign Up" 
                : "Already have an account? Sign In"
              }
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}