import { AlertDialog as AlertPrimitive } from 'radix-ui'

export const AlertDialog = AlertPrimitive.Root
export const AlertDialogTitle = AlertPrimitive.Title
export const AlertDialogDescription = AlertPrimitive.Description
export const AlertDialogCancel = AlertPrimitive.Cancel
export const AlertDialogAction = AlertPrimitive.Action

export function AlertDialogContent({ children, ...props }) {
  return (
    <AlertPrimitive.Portal>
      <AlertPrimitive.Overlay className="dialog-overlay" />
      <AlertPrimitive.Content className="dialog-panel alert-panel" {...props}>
        {children}
      </AlertPrimitive.Content>
    </AlertPrimitive.Portal>
  )
}
