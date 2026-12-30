import { useId } from "react";
import type { products } from "./catalog";
export default function ProductImage({
  product,
}: {
  product: (typeof products)[number];
}) {
  const id = useId();
  return (
    <svg viewBox="0 0 370 260" aria-hidden="true">
      <defs>
        <clipPath id={id}>
          <path d={product.outline} />
        </clipPath>
      </defs>
      <image
        href={`/hd/products/${product.file}`}
        width="370"
        height="260"
        clipPath={`url(#${id})`}
      />
    </svg>
  );
}
