/**
 * ShadcnAlert - shadcn/ui adapter alert component
 */

import { memo, forwardRef, useState, useEffect, type JSX } from 'react';
import { cn } from '../../utils/cn';
import type { IAdapterAlertProps, FeedbackVariant } from '../types';

/**
 * Variant styles
 */
const variantStyles = {
  default: 'bg-background text-foreground',
  success: 'border-green-500/50 text-green-600 dark:border-green-500 [&>svg]:text-green-600',
  error: 'border-destructive/50 text-destructive dark:border-destructive [&>svg]:text-destructive',
  warning: 'border-yellow-500/50 text-yellow-600 dark:border-yellow-500 [&>svg]:text-yellow-600',
  info: 'border-blue-500/50 text-blue-600 dark:border-blue-500 [&>svg]:text-blue-600',
};

/**
 * Filled styles: a stronger tinted background per variant
 */
const filledStyles = {
  default: 'bg-muted text-foreground',
  success: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-100',
  error: 'bg-destructive/15 text-destructive',
  warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-100',
  info: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-100',
};

/**
 * Glyph inside the default icon's circle/triangle, per variant (lucide-style)
 */
const iconPaths: Record<FeedbackVariant, string[]> = {
  default: ['M12 16v-4', 'M12 8h.01'],
  info: ['M12 16v-4', 'M12 8h.01'],
  success: ['m9 12 2 2 4-4'],
  error: ['m15 9-6 6', 'm9 9 6 6'],
  warning: ['M12 9v4', 'M12 17h.01'],
};

/**
 * Default variant icon, drawn as the alert's leading svg
 */
function DefaultIcon({ variant }: { variant: FeedbackVariant }): JSX.Element {
  return (
    <svg
      className="h-4 w-4"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      data-alert-icon={variant}
    >
      {variant === 'warning' ? (
        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
      ) : (
        <circle cx="12" cy="12" r="10" />
      )}
      {iconPaths[variant].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/**
 * Close icon
 */
function CloseIcon({ className }: { className?: string }): JSX.Element {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

/**
 * ShadcnAlert component
 */
export const ShadcnAlert = memo(
  forwardRef<HTMLDivElement, IAdapterAlertProps>(function ShadcnAlert(props, ref): JSX.Element {
    const {
      message,
      title,
      variant = 'default',
      dismissible = true,
      icon,
      hideIcon,
      actions,
      status,
      onRequestDismiss,
      bordered = true,
      filled = false,
      className,
      style,
      testId,
    } = props;

    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
      if (status === 'entering' || status === 'visible') {
        const raf = requestAnimationFrame(() => setIsVisible(true));
        return () => cancelAnimationFrame(raf);
      }
      if (status === 'exiting') {
        setIsVisible(false);
      }
      return undefined;
    }, [status]);

    return (
      <div
        ref={ref}
        role="alert"
        data-testid={testId}
        className={cn(
          'relative w-full rounded-lg p-4',
          bordered ? 'border' : 'border-0',
          '[&>svg~*]:pl-7 [&>svg+div]:translate-y-[-3px]',
          '[&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:text-foreground',
          'transition-all duration-200',
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2',
          variantStyles[variant],
          filled && filledStyles[variant],
          className
        )}
        style={style}
      >
        {!hideIcon && (icon ?? <DefaultIcon variant={variant} />)}

        <div>
          {title && <h5 className="mb-1 font-medium leading-none tracking-tight">{title}</h5>}
          <div className="text-sm [&_p]:leading-relaxed">{message}</div>

          {actions && actions.length > 0 && (
            <div className="mt-4 flex gap-2">
              {actions.map((action, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={action.onClick}
                  className={cn(
                    'inline-flex items-center justify-center rounded-md text-sm font-medium',
                    'ring-offset-background transition-colors',
                    'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                    'disabled:pointer-events-none disabled:opacity-50',
                    'h-9 px-3',
                    action.variant === 'primary' &&
                      'bg-primary text-primary-foreground hover:bg-primary/90',
                    action.variant === 'secondary' &&
                      'bg-secondary text-secondary-foreground hover:bg-secondary/80',
                    action.variant === 'danger' &&
                      'bg-destructive text-destructive-foreground hover:bg-destructive/90',
                    action.variant === 'link' && 'text-primary underline-offset-4 hover:underline',
                    !action.variant &&
                      'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                  )}
                >
                  {action.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {dismissible && (
          <button
            type="button"
            onClick={onRequestDismiss}
            className="absolute right-2 top-2 rounded-md p-1 opacity-70 hover:opacity-100 transition-opacity"
            aria-label="Dismiss"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        )}
      </div>
    );
  })
);

ShadcnAlert.displayName = 'ShadcnAlert';
