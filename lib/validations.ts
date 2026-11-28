import { z } from "zod";

// Auth
export const registerSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter").max(50),
  email: z.string().email("Email tidak valid"),
  password: z.string().min(8, "Password minimal 8 karakter"),
});

export const loginSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Password saat ini wajib diisi"),
  newPassword: z.string().min(8, "Password baru minimal 8 karakter"),
});

export const updateProfileSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter").max(50),
});

// Account
export const createAccountSchema = z.object({
  name: z.string().min(1, "Nama akun wajib diisi").max(50),
  type: z.enum(["CASH", "BANK", "EWALLET", "OTHER"]),
  initialBalance: z.string().regex(/^\d+(\.\d{1,2})?$/, "Saldo awal tidak valid"),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  icon: z.string().optional(),
});

export const updateAccountSchema = createAccountSchema.partial().extend({
  isArchived: z.boolean().optional(),
});

// Category
export const createCategorySchema = z.object({
  name: z.string().min(1, "Nama kategori wajib diisi").max(50),
  type: z.enum(["INCOME", "EXPENSE"]),
  icon: z.string().optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
});

// Transaction
export const createTransactionSchema = z.object({
  accountId: z.string().min(1, "Akun wajib dipilih"),
  categoryId: z.string().min(1, "Kategori wajib dipilih"),
  type: z.enum(["INCOME", "EXPENSE"]),
  amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Jumlah tidak valid"),
  description: z.string().min(1, "Deskripsi wajib diisi").max(200),
  notes: z.string().max(500).optional(),
  paymentMethod: z.enum(["CASH", "BANK_TRANSFER", "DEBIT_CARD", "CREDIT_CARD", "QRIS", "EWALLET", "OTHER"]).default("CASH"),
  date: z.string().min(1, "Tanggal wajib diisi"),
});

export const updateTransactionSchema = createTransactionSchema.partial();

// Transfer
export const createTransferSchema = z.object({
  fromAccountId: z.string().min(1, "Akun sumber wajib dipilih"),
  toAccountId: z.string().min(1, "Akun tujuan wajib dipilih"),
  amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Jumlah tidak valid"),
  description: z.string().max(200).optional(),
  date: z.string().min(1, "Tanggal wajib diisi"),
}).refine((data) => data.fromAccountId !== data.toAccountId, {
  message: "Akun sumber dan tujuan tidak boleh sama",
  path: ["toAccountId"],
});

// Budget
export const createBudgetSchema = z.object({
  categoryId: z.string().min(1, "Kategori wajib dipilih"),
  amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Jumlah tidak valid"),
  month: z.number().min(1).max(12),
  year: z.number().min(2020).max(2100),
});

// Savings Goal
export const createSavingsGoalSchema = z.object({
  name: z.string().min(1, "Nama tujuan wajib diisi").max(100),
  targetAmount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Target tidak valid"),
  targetDate: z.string().optional(),
  icon: z.string().optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
});

export const savingsContributionSchema = z.object({
  goalId: z.string().min(1),
  amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Jumlah tidak valid"),
  notes: z.string().max(200).optional(),
  date: z.string().min(1, "Tanggal wajib diisi"),
});
