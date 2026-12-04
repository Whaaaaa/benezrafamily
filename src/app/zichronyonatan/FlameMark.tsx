// The site's mark: the hand-drawn sun from the family's artwork, in gold.
// (The file keeps its old name so existing imports still work.)
export default function FlameMark() {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="zy-flame-mark"
      src="/zichronyonatan-art/sun-gold.png"
      width={36}
      height={36}
      alt=""
      aria-hidden="true"
    />
  );
}
