import { CircleAlert } from 'lucide-react'
import { createContext, useContext, useId, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface FormFieldContextValue {
  id: string
  describedBy: string | undefined
  invalid: boolean
  required: boolean
}

const FormFieldContext = createContext<FormFieldContextValue | null>(null)

/** Wires an input to its FormField label, hint and error (ids, aria-describedby, aria-invalid). */
export function useFormFieldControl() {
  return useContext(FormFieldContext)
}

interface FormFieldProps {
  label: string
  hint?: string
  /** Error message; when set the field is marked invalid and the message is announced. */
  error?: string | undefined
  optional?: boolean
  /** Stable id for the control (e.g. so an error summary can link to it). */
  id?: string
  className?: string
  /** Small control shown beside the label, e.g. an (i) explanation. */
  labelAddon?: ReactNode
  children: ReactNode
}

/**
 * Figma "Form field": persistent label above the input, optional hint, and an
 * error shown with icon + text (never colour alone).
 */
export function FormField({ label, hint, error, optional = false, id: idProp, className, labelAddon, children }: FormFieldProps) {
  const generatedId = useId()
  const id = idProp ?? generatedId
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <FormFieldContext.Provider value={{ id, describedBy, invalid: Boolean(error), required: !optional }}>
      <div className={cn('flex flex-col gap-2', className)}>
        {labelAddon ? (
          <div className="-my-3 flex items-center justify-between gap-2">
            <label htmlFor={id} className="text-label text-fg-primary">
              {label}
              {optional ? <span className="font-normal text-fg-muted"> (optional)</span> : null}
            </label>
            {labelAddon}
          </div>
        ) : (
          <label htmlFor={id} className="text-label text-fg-primary">
            {label}
            {optional ? <span className="font-normal text-fg-muted"> (optional)</span> : null}
          </label>
        )}
        {hint ? (
          <p id={hintId} className="-mt-1 text-body-sm text-fg-muted">
            {hint}
          </p>
        ) : null}
        {children}
        {error ? (
          <p id={errorId} className="flex items-start gap-1.5 text-body-sm text-error-fg">
            <CircleAlert aria-hidden="true" className="mt-0.5 size-icon-sm" />
            <span>{error}</span>
          </p>
        ) : null}
      </div>
    </FormFieldContext.Provider>
  )
}
