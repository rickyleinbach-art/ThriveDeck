"use client";

import { Button, type ButtonProps } from "@/components/ui/button";

// A submit button that asks first. The pages holding these buttons are Server
// Components whose rows carry server-action forms, so only the button becomes a
// client component — the form and the page stay exactly as they were.
//
// Uses window.confirm deliberately: the app already confirms this way in four
// places (community posts and comments, discarding a workout, deleting a
// peptide), and there is no dialog primitive in components/ui. Matching the
// existing pattern beats inventing a primitive for this.
//
// Every prop passes through, so each call site keeps its own variant, size and
// icon-vs-text styling.

export function ConfirmSubmitButton({
  confirm,
  children,
  ...props
}: { confirm: string } & ButtonProps) {
  return (
    <Button
      type="submit"
      {...props}
      onClick={(event) => {
        // Cancelling the click cancels the submit; the server action never runs.
        if (!window.confirm(confirm)) event.preventDefault();
      }}
    >
      {children}
    </Button>
  );
}
