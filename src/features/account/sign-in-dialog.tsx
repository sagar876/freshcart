import { useMutation, useQueryClient } from '@tanstack/react-query'
import { notify } from '@/components/ui/toast'
import { UserRound } from 'lucide-react'
import { useState } from 'react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { checkoutKeys } from '@/features/checkout/queries'
import { getErrorMessage } from '@/lib/errors'
import { demoSignIn } from './api'
import { useSessionStore } from './session-store'

/**
 * Optional sign-in for returning customers (Figma: "Have an account?"). This
 * build signs in to a demo account; there are no passwords.
 */
interface SignInPromptProps {
  title?: string
  description?: string
}

export function SignInPrompt({ title = 'Have an account?', description = 'Sign in to use saved details — or just continue as a guest.' }: SignInPromptProps = {}) {
  const [open, setOpen] = useState(false)
  return (
    <div className="flex items-center gap-3 rounded-md border border-line-subtle bg-surface p-4">
      <UserRound aria-hidden="true" className="size-icon-md shrink-0 text-icon-muted" />
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="text-label text-fg-primary">{title}</p>
        <p className="text-body-sm text-fg-muted">{description}</p>
      </div>
      <Button variant="tertiary" className="-me-2" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        Sign in
      </Button>
      <SignInDialog open={open} onOpenChange={setOpen} />
    </div>
  )
}

/** The demo sign-in dialog ("Continue as Sara Al Mansoori"). Used by SignInPrompt and the header menu. */
export function SignInDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const signIn = useSessionStore((s) => s.signIn)
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: demoSignIn,
    onSuccess: (customer) => {
      signIn(customer)
      void queryClient.invalidateQueries({ queryKey: checkoutKeys.addresses })
      onOpenChange(false)
      notify({ tone: 'success', id: 'session', message: `Signed in as ${customer.name.split(' ')[0]}` })
    },
    onError: () => notify({ tone: 'error', id: 'session', message: "Couldn't sign you in. Try again." }),
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Sign in"
        description="This demo signs you in as a returning customer with saved addresses. No password is needed."
        footer={
          <Button size="lg" fullWidth loading={mutation.isPending} loadingText="Signing in…" onClick={() => mutation.mutate()}>
            Continue as Sara Al Mansoori
          </Button>
        }
      >
        {mutation.isError ? (
          <Alert tone="error" title="Couldn't sign you in">
            {getErrorMessage(mutation.error)}
          </Alert>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
