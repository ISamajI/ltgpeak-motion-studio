export interface Review {
  author: string;
  rating: number;
  body: string;
  productHandle: string;
  productTitle: string;
  verified: boolean;
}

/**
 * Integration point for the store's reviews provider (Okendo, Yotpo, Judge.me…).
 * No review data was accessible without provider credentials, and this project
 * does not invent testimonials — so this returns an empty list and the UI falls
 * back to attributed brand statements. Return real reviews here to light up the
 * review rail on the homepage and product pages, plus AggregateRating JSON-LD.
 */
export async function getReviews(_productHandle?: string): Promise<Review[]> {
  return [];
}
