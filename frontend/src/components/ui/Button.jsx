import { cn } from '../../utils/formatters';

export function Button({ variant = 'primary', className, children, ...props }) {
  const v = {
    primary: 'btn-primary',
    ghost:   'btn-ghost',
    danger:  'btn-danger',
  }[variant] || 'btn-primary';
  return (
    <button className={cn(v, className)} {...props}>
      {children}
    </button>
  );
}
