import { LinkType } from '../enum/link-type.enum';

export function generatePath(linkType: string, linkValue: string): string {
  switch (linkType) {
    case LinkType.PRODUCT:
      return `/products/${linkValue}`;
    case LinkType.CATEGORY:
      return `/products?category=${encodeURIComponent(linkValue)}`;
    case LinkType.BRAND:
      return `/products?brand=${encodeURIComponent(linkValue)}`;
    case LinkType.SEARCH:
      return `/products?search=${encodeURIComponent(linkValue)}`;
    case LinkType.CUSTOM:
      return linkValue || '/';
    default:
      return '/';
  }
}
