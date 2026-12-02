export function Footer() {
  return (
    <footer className="border-t border-hairline">
      <div className="wrap flex h-[88px] items-center justify-between">
        <a href="#top" className="flex items-center gap-[9px] text-base font-bold">
          <img src="/foliarc-icon.png" alt="" className="size-7" width={28} height={28} />
          Foliarc
        </a>
        <span className="text-[13px] text-ink-3">© 2026 Foliarc</span>
      </div>
    </footer>
  )
}
