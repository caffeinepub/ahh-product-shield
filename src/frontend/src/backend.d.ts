import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type PublicVerificationResult = {
    __kind__: "inactive";
    inactive: {
        name: string;
        description: string;
        category: string;
        brand: string;
        registeredAt: Time;
    };
} | {
    __kind__: "notFound";
    notFound: null;
} | {
    __kind__: "authentic";
    authentic: {
        name: string;
        description: string;
        category: string;
        brand: string;
        registeredAt: Time;
    };
};
export type VerificationResult = {
    __kind__: "inactive";
    inactive: Product;
} | {
    __kind__: "notFound";
    notFound: null;
} | {
    __kind__: "authentic";
    authentic: Product;
};
export interface VerificationAttempt {
    result: VerificationResult;
    productCode: string;
    serialNumber: string;
    timestamp: Time;
}
export type Time = bigint;
export interface UserProfile {
    name: string;
}
export interface Product {
    name: string;
    productCode: string;
    description: string;
    isActive: boolean;
    serialNumber: string;
    category: string;
    brand: string;
    registeredAt: Time;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAllProducts(): Promise<Array<Product>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getVerificationHistory(limit: bigint | null): Promise<Array<VerificationAttempt>>;
    isCallerAdmin(): Promise<boolean>;
    registerProduct(name: string, brand: string, category: string, description: string, serialNumber: string): Promise<string>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setProductActiveStatus(productCode: string, isActive: boolean): Promise<void>;
    verifyProduct(productCode: string | null, serialNumber: string | null): Promise<PublicVerificationResult>;
}
