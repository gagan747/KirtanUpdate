export interface RegistrationFormData {
  name: string;
  age: string;
  gender: string;
  address: string;
  fatherName: string;
  motherName: string;
  contactNumber: string;
  parentSignature: string;
  emergencyContactNumber: string;
  medicalCondition: string;
  passportPhoto: File | null;
}

export interface SubmissionResponse {
  _id: string;
  name: string;
  age: number;
  gender: string;
  address: string;
  fatherName: string;
  motherName: string;
  contactNumber: string;
  parentSignature: string;
  emergencyContactNumber?: string;
  medicalCondition?: string;
  passportPhotoUrl?: string;
  createdAt: string;
}

export interface BackendStatus {
  mongoConnected: boolean;
  mongoUsingPlaceholder: boolean;
  cloudinaryConfigured: boolean;
}
