import type { ImageProps } from "next/image";
import logo from "@/assets/images/logo.png";
import { SITE_NAME } from "@/content/site";
import { Img } from "./Img";

/*
 * The KOMIKOMI logo (scripts/build-logo.mjs). `className` sets its height;
 * the width follows (`.site-logo` in globals.css). Give `sizes` the widest it is shown.
 */
type LogoProps = {
  className: string;
  sizes: string;
  /** Empty where the name is already given beside it. */
  alt?: string;
} & Pick<ImageProps, "loading">;

export function Logo({ className, alt = SITE_NAME, ...rest }: LogoProps) {
  return <Img src={logo} alt={alt} className={`site-logo ${className}`} {...rest} />;
}
