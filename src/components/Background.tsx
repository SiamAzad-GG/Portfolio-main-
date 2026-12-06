export function Background({ motion }: { motion: boolean }) {
  return (
    <div className={`ambient studio-background ${motion ? "studio-background-moving" : ""}`} aria-hidden="true">
      <div className="studio-light" />
      <div className="studio-vignette" />
    </div>
  );
}
