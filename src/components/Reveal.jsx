import { cloneElement, useEffect, useState } from 'react';
import { observeReveal } from '../lib/reveal.js';

/**
 * Fades its child upward as it enters the viewport.
 * `as` lets a caller keep the correct semantic element; `delay` staggers a group.
 *
 * Whether it has arrived is state, not a class put on the node from outside.
 * The class has to come back out of React on every render, because React
 * writes className as a whole attribute: a caller that changes anything in
 * the className it passes — the archive on the homepage marking a card
 * filtered, say — would otherwise wipe the class off an element the observer
 * has already stopped watching, and the card would sit at opacity nought
 * with nothing left to put it right. See lib/reveal.
 */
export default function Reveal({
  as: Tag = 'div',
  delay = 0,
  className = '',
  children,
  asChild = false,
  style: own,
  ...rest
}) {
  const [node, setNode] = useState(null);
  const [shown, setShown] = useState(false);

  /* the node itself rather than a ref, so the effect runs once it is there */
  useEffect(() => observeReveal(node, () => setShown(true)), [node]);

  /* a caller's own inline style rides along with the stagger */
  const style = delay || own ? { ...own, ...(delay ? { transitionDelay: `${delay}ms` } : null) } : undefined;

  const classes = (base) => [base, shown ? 'is-visible' : ''].filter(Boolean).join(' ');

  if (asChild) {
    return cloneElement(children, {
      ref: setNode,
      'data-reveal': '',
      style,
      className: classes(children.props.className ?? ''),
    });
  }

  return (
    <Tag ref={setNode} data-reveal="" className={classes(className)} style={style} {...rest}>
      {children}
    </Tag>
  );
}
