import * as React from 'react';
import { Text as RNText } from 'react-native';
import { cn } from '~/lib/utils';

const Text = React.forwardRef<RNText, React.ComponentPropsWithoutRef<typeof RNText>>(
  ({ className, ...props }, ref) => {
    return (
      <RNText
        className={cn('text-base text-foreground font-normal', className)}
        ref={ref}
        {...props}
      />
    );
  }
);
Text.displayName = 'Text';

export { Text };
