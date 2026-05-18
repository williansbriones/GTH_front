export default function Spinner({ size = 'md', className = '' }) {
  const sizes = { sm: 'h-4 w-4', md: 'h-6 w-6', lg: 'h-10 w-10' };
  return (
    <div
      className={`animate-spin rounded-full border-2 border-slate-600 border-t-green-500 ${sizes[size] ?? sizes.md} ${className}`}
    />
  );
}
