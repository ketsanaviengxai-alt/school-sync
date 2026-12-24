import { PaymentStatus, RegistrationType, StudentStatus, VerificationStatus } from '../types';

export type BadgeVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export const STATUS_META: Record<StudentStatus, { label: string; variant: BadgeVariant }> = {
  active: { label: 'ກຳລັງຮຽນ', variant: 'success' },
  transferred: { label: 'ຍ້າຍໂຮງຮຽນ', variant: 'warning' },
  graduated: { label: 'ຈົບການສຶກສາ', variant: 'info' },
  suspended: { label: 'ພັກການຮຽນ', variant: 'secondary' },
  dropped: { label: 'ອອກຮຽນ', variant: 'danger' },
};

export const STUDENT_STATUS_ORDER: StudentStatus[] = [
  'active',
  'transferred',
  'graduated',
  'suspended',
  'dropped',
];

export const REG_TYPE_META: Record<RegistrationType, { label: string; variant: BadgeVariant }> = {
  new: { label: 'ນັກຮຽນໃໝ່', variant: 'primary' },
  returning: { label: 'ນັກຮຽນເກົ່າ', variant: 'info' },
  promoted: { label: 'ເລື່ອນຊັ້ນ', variant: 'success' },
  repeat: { label: 'ຮຽນຊ້ຳຊັ້ນ', variant: 'warning' },
};

export const VERIFY_META: Record<VerificationStatus, { label: string; variant: BadgeVariant }> = {
  pending: { label: 'ລໍຖ້າກວດສອບ', variant: 'warning' },
  verified: { label: 'ກວດສອບແລ້ວ', variant: 'success' },
  rejected: { label: 'ບໍ່ຜ່ານ', variant: 'danger' },
};

export const PAYMENT_META: Record<PaymentStatus, { label: string; variant: BadgeVariant }> = {
  unpaid: { label: 'ຍັງບໍ່ຈ່າຍ', variant: 'danger' },
  partial: { label: 'ຈ່າຍບາງສ່ວນ', variant: 'warning' },
  paid: { label: 'ຈ່າຍຄົບ', variant: 'success' },
};
