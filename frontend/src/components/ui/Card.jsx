import { motion } from 'framer-motion';
import { cn } from '../../utils/formatters';

export function Card({ className, animated = true, children, ...rest }) {
  const Comp = animated ? motion.div : 'div';
  return (
    <Comp
      {...(animated && {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.35, ease: 'easeOut' },
      })}
      className={cn('panel p-5', className)}
      {...rest}
    >
      {children}
    </Comp>
  );
}
