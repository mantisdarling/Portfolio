/** Give the decoder a short head start before a video scrolls into view. */
export function observePlayback(element: Element, onChange: (playing: boolean) => void) {
  let near = false;
  let playing = false;
  const sync = () => {
    const next = near && !document.hidden;
    if (next === playing) return;
    playing = next;
    onChange(next);
  };
  const observer = new IntersectionObserver(entries => {
    near = entries.at(-1)?.isIntersecting ?? false;
    sync();
  }, { rootMargin: "480px 0px" });
  observer.observe(element);
  document.addEventListener("visibilitychange", sync);
  return () => {
    observer.disconnect();
    document.removeEventListener("visibilitychange", sync);
    near = false;
    sync();
  };
}
