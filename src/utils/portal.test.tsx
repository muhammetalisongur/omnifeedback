/**
 * createFeedbackPortal unit tests
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createFeedbackPortal, FEEDBACK_ROOT_ATTRIBUTE, FEEDBACK_ROOT_PROPS } from './portal';

function Portal(): React.ReactElement {
  return createFeedbackPortal(<span>in portal</span>, document.body);
}

describe('createFeedbackPortal', () => {
  it('renders into the container inside a marked display:contents wrapper', () => {
    render(<Portal />);

    const wrapper = screen.getByText('in portal').parentElement;
    expect(wrapper?.getAttribute(FEEDBACK_ROOT_ATTRIBUTE)).toBe('');
    expect(wrapper?.style.display).toBe('contents');
    expect(wrapper?.parentElement).toBe(document.body);
  });

  it('exposes props that mark an element as an OmniFeedback root', () => {
    render(<div {...FEEDBACK_ROOT_PROPS}>root</div>);
    expect(screen.getByText('root').hasAttribute('data-omnifeedback')).toBe(true);
  });
});
