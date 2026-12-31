export type UserRole = "donor" | "volunteer" | "admin";
export type UserStatus = "active" | "blocked";
export type BloodGroup = "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";
export type DonationStatus = "pending" | "inprogress" | "done" | "canceled";

export const BLOOD_GROUPS: BloodGroup[] = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

export interface AppUser {
  id: string;
  name: string;
  email: string;
  image?: string;
  bloodGroup?: string;
  district?: string;
  upazila?: string;
  role: UserRole;
  status: UserStatus;
  createdAt?: string;
}

export interface DonationRequest {
  _id: string;
  requesterName: string;
  requesterEmail: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: BloodGroup;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  status: DonationStatus;
  donorName?: string | null;
  donorEmail?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface FundingRecord {
  _id: string;
  userName: string;
  userEmail: string;
  userAvatar?: string;
  amount: number;
  currency: string;
  transactionId: string;
  paymentMethod: string;
  status: string;
  createdAt: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalDonors: number;
  totalFunding: number;
  totalDonationRequests: number;
  statusBreakdown: {
    pending: number;
    inprogress: number;
    done: number;
    canceled: number;
  };
  charts: {
    daily: { label: string; requests: number }[];
    weekly: { label: string; requests: number }[];
    monthly: { label: string; requests: number }[];
  };
}

export interface DistrictItem {
  id: string;
  division_id: string;
  name: string;
  bn_name?: string;
}

export interface UpazilaItem {
  id: string;
  district_id: string;
  name: string;
  bn_name?: string;
}
