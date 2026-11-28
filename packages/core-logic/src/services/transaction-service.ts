import { supabase } from "../lib/supabase";
import { formatValidationErrors } from "../lib/utils/format-errors";
import type { ExpenseCategoryType, PaymentMethodType, SavedSpot, Transaction } from "../types/database";
import type { ServiceResponse } from "../types/response";

export interface CreateTransactionPayload {
  userId: string;
  amount: number;
  category: ExpenseCategoryType;
  paymentMethod: PaymentMethodType;
  spotId?: string | null;
  paymentProvider?: string | null;
  notes?: string | null;
  receiptUrl?: string | null;
  tags?: string[];
  transactionTime?: string;
}

export interface GetRecentTransactionsOptions {
  userId: string;
  limit?: number;
}

/**
 * Creates and persists a new financial expense transaction in Supabase.
 * Optionally links to an active transit spot if auto-detected or selected by user.
 */
export async function createTransaction(payload: CreateTransactionPayload): Promise<ServiceResponse<Transaction>> {
  try {
    if (!payload.userId) {
      return {
        success: false,
        message: "User ID is required to create a transaction.",
        errors: { userId: "User ID missing from context." },
      };
    }

    if (!payload.amount || payload.amount <= 0) {
      return {
        success: false,
        message: "Transaction amount must be greater than zero.",
        errors: { amount: "Amount must be greater than 0." },
      };
    }

    const { data, error } = await supabase
      .from("transactions")
      .insert({
        user_id: payload.userId,
        amount: payload.amount,
        category: payload.category,
        payment_method: payload.paymentMethod,
        spot_id: payload.spotId || null,
        payment_provider: payload.paymentProvider || null,
        notes: payload.notes?.trim() || null,
        receipt_url: payload.receiptUrl || null,
        tags: payload.tags || [],
        transaction_time: payload.transactionTime || new Date().toISOString(),
      })
      .select("*, spot:saved_spots(*)")
      .single();

    if (error) {
      return formatValidationErrors(error, "Failed to create transaction record.");
    }

    return {
      success: true,
      message: "Transaction recorded successfully.",
      data: data as Transaction,
    };
  } catch (err) {
    return formatValidationErrors(err, "An unexpected error occurred while saving the transaction.");
  }
}

/**
 * Fetches recent non-deleted transactions for a user, sorted descending by transaction time.
 */
export async function getRecentTransactions({
  userId,
  limit = 20,
}: GetRecentTransactionsOptions): Promise<ServiceResponse<Transaction[]>> {
  try {
    if (!userId) {
      return {
        success: false,
        message: "User ID is required.",
        errors: { userId: "Missing user ID." },
      };
    }

    const { data, error } = await supabase
      .from("transactions")
      .select("*, spot:saved_spots(*)")
      .eq("user_id", userId)
      .is("deleted_at", null)
      .order("transaction_time", { ascending: false })
      .limit(limit);

    if (error) {
      return formatValidationErrors(error, "Failed to retrieve transactions.");
    }

    return {
      success: true,
      message: "Transactions loaded successfully.",
      data: (data || []) as Transaction[],
    };
  } catch (err) {
    return formatValidationErrors(err, "Failed to retrieve transactions.");
  }
}

/**
 * Fetches user's saved transit spots to allow linking during transaction creation.
 */
export async function getUserSavedSpots(userId: string): Promise<ServiceResponse<SavedSpot[]>> {
  try {
    if (!userId) {
      return {
        success: false,
        message: "User ID is required.",
        errors: { userId: "Missing user ID." },
      };
    }

    const { data, error } = await supabase
      .from("saved_spots")
      .select("*")
      .eq("user_id", userId)
      .is("deleted_at", null)
      .order("visit_count", { ascending: false });

    if (error) {
      return formatValidationErrors(error, "Failed to load saved transit spots.");
    }

    return {
      success: true,
      message: "Saved spots loaded successfully.",
      data: (data || []) as SavedSpot[],
    };
  } catch (err) {
    return formatValidationErrors(err, "Failed to load saved transit spots.");
  }
}
