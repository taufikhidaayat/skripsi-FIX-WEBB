import { FetchParams } from "@/types/fetchParams";
import { fetchDistributors } from "../hook/distributor/useDistributors";
import { QueryFunctionContext, useMutation, useQuery } from "@tanstack/react-query";
import { addDistributor } from "../hook/distributor/useAddDistributor";
import { updateDistributor } from "../hook/distributor/useUpdateDistributor";
import { deleteDistributor } from "../hook/distributor/useDeleteDistributor";
import { fetchDistributorById } from "../hook/distributor/useDistributorById";
import { DistributorByIdResponse } from "@/types/distributor/distributorByIdResponse";

export const useDistributors = (params: FetchParams) => {
  return useQuery({
    queryKey: ['distributors', params],
    queryFn: ({ queryKey }: QueryFunctionContext) => {
      const [, params] = queryKey as [string, FetchParams];
      return fetchDistributors(params);
    },
  });
};

export const useDistributorById = (id: string | undefined) => {
  return useQuery<DistributorByIdResponse, Error>({
    queryKey: ['distributor', id],
    queryFn: () => fetchDistributorById(id),
    enabled: !!id,
  });
};

export const useAddDistributor = () => {
  return useMutation({
    mutationFn: (data: { name: string; transactionDate: string; amount: number; note?: string }) =>
      addDistributor(data),
  });
};

export const useUpdateDistributor = (id: string | undefined) => {
  return useMutation({
    mutationFn: (data: { name?: string; transactionDate?: string; amount?: number; note?: string }) =>
      updateDistributor(data, id),
  });
};

export const useDeleteDistributor = () => {
  return useMutation({
    mutationFn: (id: string) => deleteDistributor(id),
  });
};
