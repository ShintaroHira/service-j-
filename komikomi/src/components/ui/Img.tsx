import Image, { type ImageProps, type StaticImageData } from "next/image";

type ImgProps = Omit<ImageProps, "src" | "fill"> & { src: StaticImageData };

/**
 * next/image for statically imported files, with the layout ratio pinned to
 * the source file's own ratio. Without it the height would follow whichever
 * resized variant was delivered, which can be off by a fraction of a pixel.
 */
export function Img({ src, alt, style, ...rest }: ImgProps) {
  return <Image src={src} alt={alt} style={{ aspectRatio: `${src.width} / ${src.height}`, ...style }} {...rest} />;
}
