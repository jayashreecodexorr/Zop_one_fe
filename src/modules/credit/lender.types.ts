/** One of the active lenders of the dealership (GET /lenders). */
export interface Lender {
  id: string;
  name: string;
}

/** Body of POST /lenders; needs dealership.manage. */
export interface LenderDto {
  name: string;
}
