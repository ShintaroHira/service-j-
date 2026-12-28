import { phrases } from "@/lib/phrases";

/**
 * A short text whose lines break only between its phrases on phones, where a
 * line has little room (.phrase in globals.css). For titles and centred texts;
 * on wider screens it is plain text.
 */
export function Phrases({ text }: { text: string }) {
  return phrases(text).map((phrase, index) => (
    <span key={index} className="phrase">
      {phrase}
    </span>
  ));
}
