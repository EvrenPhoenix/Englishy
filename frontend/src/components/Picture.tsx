import { pictureOf } from "../data/pictures";
import { classes } from "./ui";

/** A picture from static/pictures. It never carries meaning on its own, so screen readers skip it. */
export function Picture({ name, className }: { name: string; className?: string }) {
  return (
    <img
      src={`/pictures/${name}.svg`}
      alt=""
      width={64}
      height={64}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={classes("shrink-0 select-none", className ?? "size-16")}
    />
  );
}

/** The picture of a word of the word bank ("apple", or "bank:apple" for a saved word), or nothing. */
export function WordPicture({ wordId, className }: { wordId: string; className?: string }) {
  const name = pictureOf(wordId.replace(/^bank:/, ""));
  return name ? <Picture name={name} className={className} /> : null;
}
