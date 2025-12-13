'use client'

import { useState } from "react"
import { Copy, Check } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"

interface TestCredentialsPopupProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onUseCreds: (email: string, password: string) => void
}

export default function TestCredentialsPopup({ 
  open, 
  onOpenChange,
  onUseCreds 
}: TestCredentialsPopupProps) {
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [copiedPassword, setCopiedPassword] = useState(false)
  const { toast } = useToast()

  const testEmail = "test12@gmail.com"
  const testPassword = "test12@2003"

  const copyToClipboard = async (text: string, type: 'email' | 'password') => {
    try {
      await navigator.clipboard.writeText(text)
      
      if (type === 'email') {
        setCopiedEmail(true)
        setTimeout(() => setCopiedEmail(false), 2000)
      } else {
        setCopiedPassword(true)
        setTimeout(() => setCopiedPassword(false), 2000)
      }

      toast({
        title: "Copied!",
        description: `${type === 'email' ? 'Email' : 'Password'} copied to clipboard`,
      })
    } catch {
      toast({
        variant: "destructive",
        title: "Failed to copy",
        description: "Please copy manually",
      })
    }
  }

  const handleAutoFill = () => {
    onUseCreds(testEmail, testPassword)
    onOpenChange(false)
    
    // Mark as visited
    fetch('/api/visitor', { method: 'POST' })
    
    toast({
      title: "Credentials filled!",
      description: "Test credentials have been auto-filled in the login form",
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-2xl">Welcome! 🎉</DialogTitle>
          <DialogDescription className="text-base">
            We&apos;ve noticed this is your first time here. To make it easier for you to explore our platform, 
            here are test credentials you can use right away!
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          {/* Email Credential */}
          <div className="border rounded-lg p-4 bg-muted/50">
            <div className="flex justify-between items-start mb-2">
              <label className="text-sm font-medium text-muted-foreground">Email</label>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => copyToClipboard(testEmail, 'email')}
              >
                {copiedEmail ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
            <p className="text-lg font-mono font-semibold">{testEmail}</p>
          </div>

          {/* Password Credential */}
          <div className="border rounded-lg p-4 bg-muted/50">
            <div className="flex justify-between items-start mb-2">
              <label className="text-sm font-medium text-muted-foreground">Password</label>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => copyToClipboard(testPassword, 'password')}
              >
                {copiedPassword ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
            <p className="text-lg font-mono font-semibold">{testPassword}</p>
          </div>

          {/* Info Box */}
          <div className="border-l-4 border-blue-500 bg-blue-50 dark:bg-blue-950 p-4 rounded">
            <p className="text-sm text-blue-900 dark:text-blue-100">
              <strong>Note:</strong> These are demo credentials for testing purposes. 
              You can also create your own account if you&apos;d like to test the full registration process.
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <Button 
            variant="outline" 
            className="flex-1"
            onClick={() => {
              onOpenChange(false)
              // Mark as visited even if they skip
              fetch('/api/visitor', { method: 'POST' })
            }}
          >
            I&apos;ll Register Instead
          </Button>
          <Button 
            className="flex-1"
            onClick={handleAutoFill}
          >
            Use Test Credentials
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
