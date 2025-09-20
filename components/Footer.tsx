// components/Footer.tsx
export default function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto max-w-5xl px-4 py-6 text-sm text-gray-500 flex flex-wrap items-center justify-between gap-2">
        <p>© {new Date().getFullYear()} MoveIQ</p>
        <p className="space-x-4">
          <a className="hover:underline" href="/privacy">Privacy</a>
          <a className="hover:underline" href="/terms">Terms</a>
          <a className="hover:underline" href="/contact">Contact</a>
        </p>
      </div>
    </footer>
  );
}
