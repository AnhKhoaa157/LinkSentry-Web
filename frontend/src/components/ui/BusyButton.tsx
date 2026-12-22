import type { ComponentPropsWithoutRef } from 'react';

interface Props extends Omit<ComponentPropsWithoutRef<'button'>, 'aria-busy' | 'aria-disabled'> {
  readonly isBusy: boolean;
}

/**
 * A button that ignores presses while its request runs. It is not `disabled` then, because a
 * browser takes the focus away from a disabled button, and keyboard and screen reader users would
 * have to start again from the top of the page.
 */
export function BusyButton({ isBusy, onClick, ...rest }: Props) {
  return (
    <button
      type="button"
      {...rest}
      aria-busy={isBusy}
      aria-disabled={isBusy}
      // For a submit button this also stops Enter in a field, which presses the button.
      onClick={isBusy ? (event) => event.preventDefault() : onClick}
    />
  );
}
