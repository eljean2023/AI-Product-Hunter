export interface AddProductState {
  status: "idle" | "error" | "success";
  errorMessage?: string;
  productId?: string;
}

export const INITIAL_ADD_PRODUCT_STATE: AddProductState = { status: "idle" };
