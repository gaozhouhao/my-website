import renderImage from "../opengraph-image-zh";

// Keep the public image URL outside the two language-specific root layouts.
export const dynamic = "force-static";

export function GET() {
  return renderImage();
}
