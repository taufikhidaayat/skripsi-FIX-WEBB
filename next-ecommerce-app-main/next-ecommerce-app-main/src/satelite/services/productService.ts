import { fetchProducts } from "../hook/product/useProducts";
import { QueryFunctionContext, useInfiniteQuery, useMutation, useQuery } from "@tanstack/react-query";
import { fetchProductById } from "../hook/product/useProductById";
import { ProductByIdResponse } from "@/types/product/productByIdResponse";
import { FetchProductsParams } from "@/types/product/fetchProductParams";
import { ProductsResponse } from "@/types/product/productsResponse";
import { RatingInput } from "@/types/product/ratingInput";
import { updateRating } from "../hook/product/useUpdateRating";
import { addRating } from "../hook/product/useAddRating";
import { ProductReviewsResponse } from "@/types/product/productReviewsResponse";
import { fetchProductReviews } from "../hook/product/useProductReviews";

export const useProducts = (params: FetchProductsParams) => {
  return useQuery({
    queryKey: ['products', params],
    queryFn: ({ queryKey }: QueryFunctionContext) => {
      const [, params] = queryKey as [string, FetchProductsParams];
      return fetchProducts(params);
    },
  });
};

export const useAllProducts = (params: FetchProductsParams) => {
  return useInfiniteQuery<ProductsResponse, Error>({
    queryKey: ['products', params],
    queryFn: ({ pageParam = 1 }: QueryFunctionContext) => {
      const updatedParams = { ...params, page: pageParam as number, limit: params.limit ?? 10 };
      return fetchProducts(updatedParams);
    },
    getNextPageParam: (lastPage) => {
      const { meta } = lastPage.data;
      return meta.page < meta.totalPages ? meta.page + 1 : undefined;
    },
    initialPageParam: 1,
  });
};

export const useProductById = (productId: string) => {
  return useQuery<ProductByIdResponse, Error>({
    queryKey: ['product', productId],
    queryFn: () => fetchProductById(productId),
    enabled: !!productId,
  });
};

export const useAddRating = () => {
  return useMutation({
    mutationFn: (input: RatingInput) => addRating(input),
  });
};

export const useUpdateRating = () => {
  return useMutation({
    mutationFn: (input: RatingInput) => updateRating(input),
  });
};

export const useAllProductReviews = (productId: string, params: FetchProductsParams) => {
  return useInfiniteQuery<ProductReviewsResponse, Error>({
    queryKey: ['product-reviews', productId, params],
    queryFn: ({ pageParam = 1 }: QueryFunctionContext) => {
      const updatedParams = { ...params, page: pageParam as number, limit: params.limit ?? 10 };
      return fetchProductReviews(productId, updatedParams);
    },
    getNextPageParam: (lastPage) => {
      const { meta } = lastPage.data;
      return meta.page < meta.totalPages ? meta.page + 1 : undefined;
    },
    initialPageParam: 1,
    enabled: !!productId,
  });
};