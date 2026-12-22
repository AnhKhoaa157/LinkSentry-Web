import { Fragment } from 'react';

/** Before a dot, and after a sign that ends a part, but not inside "//". */
const PARTS = /(?=\.)|(?<=[/?&=@])(?!\/)/;

/**
 * A link or host as plain text that wraps between its parts, so a narrow screen does not cut a name
 * in the middle. The parent needs `wrap-anywhere` for a part that is longer than the line.
 */
export function LinkText({ children }: { readonly children: string }) {
  return children.split(PARTS).map((part, index) => (
    <Fragment key={index}>
      {index > 0 ? <wbr /> : null}
      {part}
    </Fragment>
  ));
}
