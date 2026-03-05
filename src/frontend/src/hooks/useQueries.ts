import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Product,
  PublicVerificationResult,
  VerificationAttempt,
} from "../backend.d";
import { useActor } from "./useActor";

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isCallerAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllProducts() {
  const { actor, isFetching } = useActor();
  return useQuery<Product[]>({
    queryKey: ["allProducts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetVerificationHistory(limit?: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery<VerificationAttempt[]>({
    queryKey: ["verificationHistory", limit?.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getVerificationHistory(limit ?? null);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useVerifyProduct() {
  const { actor } = useActor();
  return useMutation<
    PublicVerificationResult,
    Error,
    { productCode: string | null; serialNumber: string | null }
  >({
    mutationFn: async ({ productCode, serialNumber }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.verifyProduct(productCode, serialNumber);
    },
  });
}

export function useRegisterProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation<
    string,
    Error,
    {
      name: string;
      brand: string;
      category: string;
      description: string;
      serialNumber: string;
    }
  >({
    mutationFn: async ({
      name,
      brand,
      category,
      description,
      serialNumber,
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.registerProduct(
        name,
        brand,
        category,
        description,
        serialNumber,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allProducts"] });
    },
  });
}

export function useSetProductActiveStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation<void, Error, { productCode: string; isActive: boolean }>({
    mutationFn: async ({ productCode, isActive }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.setProductActiveStatus(productCode, isActive);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allProducts"] });
    },
  });
}
