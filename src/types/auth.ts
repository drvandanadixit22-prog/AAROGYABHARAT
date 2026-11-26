export type UserRole = 'patient' | 'doctor';

export interface AuthUser {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  age?: number;
  weight?: number;
  specialty?: string;
  nmcRegId?: string;
  isDemo?: boolean;
}

export interface LiveConsultingPatient {
  id: string;
  patientName: string;
  email: string;
  age?: number;
  weight?: number;
  medicalConditions: string[];
  knownAllergies: string[];
  consultingSection: string;
  consultingSpecialty?: string;
  status: 'Logged In · Consulting' | 'In Video Call' | 'Waiting for Doctor' | 'Prescribed';
  loggedInAt: string;
  lastActivityAt: string;
}

export interface DoctorPatientConsultation {
  id: string;
  patientId?: string;
  patientName: string;
  age: number;
  symptom: string;
  specialtyName?: string;
  doctorName?: string;
  timeSlot: string;
  status: 'Waiting' | 'In Consultation' | 'Prescribed' | 'Completed';
  prescription?: string;
  createdAt?: string;
}

export interface PatientLoginNotification {
  id: string;
  patientId: string;
  patientName: string;
  message: string;
  timestamp: string;
}
