import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

type UserRole = 'patient' | 'doctor';

interface StoredUser {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  salt: string;
  passwordHash: string;
  age?: number;
  weight?: number;
  specialty?: string;
  nmcRegId?: string;
}

interface PublicUser {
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

interface LiveConsultingPatient {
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

interface DoctorConsultationRecord {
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
  createdAt: string;
}

interface PatientNotification {
  id: string;
  patientId: string;
  patientName: string;
  message: string;
  timestamp: string;
}

interface AuthenticatedRequest extends Request {
  authUser?: PublicUser;
  authToken?: string;
}

// In-memory store for fast real-time doctor-patient sync
const usersByEmail = new Map<string, StoredUser>();
const activeTokens = new Map<string, { user: PublicUser; expiresAt: number }>();
const liveConsultingPatients = new Map<string, LiveConsultingPatient>();
const doctorConsultations: DoctorConsultationRecord[] = [
  {
    id: 'CONS-9101',
    patientName: 'Ameya Dixit',
    age: 11,
    symptom: 'Persistent dry cough & mild fever for 2 days',
    specialtyName: 'Pediatrics & Child Health',
    doctorName: 'Dr. Ananya Rao',
    timeSlot: '10:30 AM (Today)',
    status: 'Waiting',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'CONS-9102',
    patientName: 'Priya Sharma',
    age: 34,
    symptom: 'Seasonal allergy & sinus congestion',
    specialtyName: 'ENT (Ear, Nose & Throat)',
    doctorName: 'Dr. Ananya Rao',
    timeSlot: '11:00 AM (Today)',
    status: 'Completed',
    prescription: 'Tab. Levocetirizine 5mg OD x 5 days + Saline Nasal Spray',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'CONS-9103',
    patientName: 'Rajendra Singh',
    age: 68,
    symptom: 'Routine hypertension check & joint stiffness',
    specialtyName: 'Geriatrics & Senior Care',
    doctorName: 'Dr. Ananya Rao',
    timeSlot: '11:30 AM (Today)',
    status: 'In Consultation',
    createdAt: new Date().toISOString(),
  },
];
const patientNotifications: PatientNotification[] = [];
const doctorSseClients = new Set<Response>();

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const actual = Buffer.from(hashPassword(password, salt), 'hex');
  const expected = Buffer.from(expectedHash, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function createSignedToken(user: PublicUser): string {
  const payloadObj = {
    uid: user.id,
    role: user.role,
    iat: Date.now(),
    nonce: crypto.randomBytes(12).toString('hex'),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payloadB64).digest('base64url');
  const token = `${payloadB64}.${sig}`;
  activeTokens.set(token, { user, expiresAt: Date.now() + 1000 * 60 * 60 * 12 });
  return token;
}

function verifyBearerToken(rawToken: string | undefined): PublicUser | null {
  if (!rawToken || !rawToken.includes('.')) return null;
  const [payloadB64, sig] = rawToken.split('.');
  if (!payloadB64 || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payloadB64).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  const session = activeTokens.get(rawToken);
  if (!session || session.expiresAt < Date.now()) {
    activeTokens.delete(rawToken);
    return null;
  }
  return session.user;
}

function extractToken(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (typeof req.query.token === 'string' && req.query.token.trim()) {
    return req.query.token.trim();
  }
  return undefined;
}

function requireAuth(role?: UserRole) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const token = extractToken(req);
    const user = verifyBearerToken(token);
    if (!user) {
      return res.status(401).json({ error: 'Authentication required. Please sign in.' });
    }
    if (role && user.role !== role) {
      return res.status(403).json({ error: `Access restricted to ${role} accounts.` });
    }
    req.authUser = user;
    req.authToken = token;
    next();
  };
}

function broadcastToDoctors(eventType: string, payload: unknown): void {
  const frame = `event: ${eventType}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const client of doctorSseClients) {
    try {
      client.write(frame);
    } catch {
      doctorSseClients.delete(client);
    }
  }
}

function recordPatientLoginAndNotifyDoctors(user: PublicUser, extra?: {
  age?: number;
  weight?: number;
  medicalConditions?: string[];
  knownAllergies?: string[];
  consultingSection?: string;
  consultingSpecialty?: string;
}): LiveConsultingPatient {
  const nowIso = new Date().toISOString();
  const timeDisplay = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const existing = liveConsultingPatients.get(user.id);
  const entry: LiveConsultingPatient = {
    id: user.id,
    patientName: user.name,
    email: user.email,
    age: extra?.age ?? user.age ?? existing?.age,
    weight: extra?.weight ?? user.weight ?? existing?.weight,
    medicalConditions: extra?.medicalConditions ?? existing?.medicalConditions ?? [],
    knownAllergies: extra?.knownAllergies ?? existing?.knownAllergies ?? [],
    consultingSection: extra?.consultingSection ?? existing?.consultingSection ?? 'General Consultation',
    consultingSpecialty: extra?.consultingSpecialty ?? existing?.consultingSpecialty,
    status: 'Logged In · Consulting',
    loggedInAt: existing?.loggedInAt ?? nowIso,
    lastActivityAt: nowIso,
  };
  liveConsultingPatients.set(user.id, entry);

  const ageLabel = entry.age ? `${entry.age}y` : 'Age N/A';
  const weightLabel = entry.weight ? `, ${entry.weight}kg` : '';
  const notif: PatientNotification = {
    id: `NOTIF-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    patientId: user.id,
    patientName: user.name,
    message: `${user.name} (${ageLabel}${weightLabel}) logged in and is consulting (${entry.consultingSection})`,
    timestamp: timeDisplay,
  };
  patientNotifications.unshift(notif);
  if (patientNotifications.length > 30) {
    patientNotifications.length = 30;
  }

  broadcastToDoctors('live-state', getDoctorSnapshot());
  return entry;
}

function getDoctorSnapshot() {
  const patients = Array.from(liveConsultingPatients.values()).sort(
    (a, b) => new Date(b.lastActivityAt).getTime() - new Date(a.lastActivityAt).getTime()
  );
  return {
    livePatients: patients,
    consultations: doctorConsultations,
    notifications: patientNotifications,
  };
}

function toPublicUser(u: StoredUser): PublicUser {
  return {
    id: u.id,
    role: u.role,
    name: u.name,
    email: u.email,
    age: u.age,
    weight: u.weight,
    specialty: u.specialty,
    nmcRegId: u.nmcRegId,
  };
}

function isValidEmail(email: string): boolean {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'AarogyaBharat API' });
  });

  // 1. Register new Patient or Doctor
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const body = req.body ?? {};
    const role: UserRole = body.role === 'doctor' ? 'doctor' : 'patient';
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (name.length < 2 || name.length > 80) {
      return res.status(400).json({ error: 'Please enter a valid full name (2-80 characters).' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }
    if (usersByEmail.has(`${role}:${email}`)) {
      return res.status(409).json({ error: `A ${role} account with this email already exists. Please sign in.` });
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(password, salt);
    const id = `${role === 'doctor' ? 'DOC' : 'PAT'}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

    const stored: StoredUser = {
      id,
      role,
      name,
      email,
      salt,
      passwordHash,
      age: typeof body.age === 'number' && body.age > 0 && body.age < 130 ? body.age : undefined,
      weight: typeof body.weight === 'number' && body.weight > 0 && body.weight < 350 ? body.weight : undefined,
      specialty: role === 'doctor' && typeof body.specialty === 'string' ? body.specialty.trim() : undefined,
      nmcRegId: role === 'doctor' && typeof body.nmcRegId === 'string' ? body.nmcRegId.trim() : undefined,
    };

    usersByEmail.set(`${role}:${email}`, stored);
    const pub = toPublicUser(stored);
    const token = createSignedToken(pub);

    if (role === 'patient') {
      recordPatientLoginAndNotifyDoctors(pub, {
        age: pub.age,
        weight: pub.weight,
        consultingSection: 'Doctor Consultation Portal',
      });
    }

    return res.status(201).json({ token, user: pub });
  });

  // 2. Login existing Patient or Doctor
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const body = req.body ?? {};
    const role: UserRole = body.role === 'doctor' ? 'doctor' : 'patient';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const stored = usersByEmail.get(`${role}:${email}`);
    if (!stored || !verifyPassword(password, stored.salt, stored.passwordHash)) {
      return res.status(401).json({ error: `Invalid ${role} email or password.` });
    }

    const pub = toPublicUser(stored);
    const token = createSignedToken(pub);

    if (role === 'patient') {
      recordPatientLoginAndNotifyDoctors(pub, {
        age: typeof body.age === 'number' ? body.age : pub.age,
        weight: typeof body.weight === 'number' ? body.weight : pub.weight,
        consultingSection: 'Doctor Consultation Portal',
      });
    }

    return res.json({ token, user: pub });
  });

  // 3. Instant 1-Click Sandbox Demo Sign-In (separate endpoints/flows for Patient vs Doctor)
  app.post('/api/auth/demo-login', (req: Request, res: Response) => {
    const body = req.body ?? {};
    const role: UserRole = body.role === 'doctor' ? 'doctor' : 'patient';

    if (role === 'doctor') {
      const doctorUser: PublicUser = {
        id: 'DOC-DEMO-ANANYA',
        role: 'doctor',
        name: typeof body.name === 'string' && body.name.trim() ? body.name.trim() : 'Dr. Ananya Rao',
        email: 'ananya.rao@aarogyabharat.in',
        specialty: 'MD Pediatrics & General Medicine',
        nmcRegId: 'RMC-2019-44810',
        isDemo: true,
      };
      const token = createSignedToken(doctorUser);
      return res.json({ token, user: doctorUser });
    }

    const patientName =
      typeof body.name === 'string' && body.name.trim().length >= 2
        ? body.name.trim().slice(0, 80)
        : 'Ameya Dixit';
    const age = typeof body.age === 'number' && body.age > 0 && body.age < 130 ? body.age : 11;
    const weight = typeof body.weight === 'number' && body.weight > 0 && body.weight < 350 ? body.weight : 42;
    const patientId = `PAT-SESSION-${patientName.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12) || 'guest'}`;

    const patientUser: PublicUser = {
      id: patientId,
      role: 'patient',
      name: patientName,
      email: 'ameya.dixit@aarogyabharat.in',
      age,
      weight,
      isDemo: true,
    };
    const token = createSignedToken(patientUser);
    recordPatientLoginAndNotifyDoctors(patientUser, {
      age,
      weight,
      medicalConditions: Array.isArray(body.medicalConditions) ? body.medicalConditions.slice(0, 10) : [],
      knownAllergies: Array.isArray(body.knownAllergies) ? body.knownAllergies.slice(0, 10) : [],
      consultingSection: 'Doctor Consultation Portal',
    });

    return res.json({ token, user: patientUser });
  });

  // 4. Logout
  app.post('/api/auth/logout', requireAuth(), (req: AuthenticatedRequest, res: Response) => {
    if (req.authToken) {
      activeTokens.delete(req.authToken);
    }
    if (req.authUser?.role === 'patient') {
      liveConsultingPatients.delete(req.authUser.id);
      broadcastToDoctors('live-state', getDoctorSnapshot());
    }
    return res.json({ success: true });
  });

  // 5. Current authenticated user
  app.get('/api/auth/me', requireAuth(), (req: AuthenticatedRequest, res: Response) => {
    return res.json({ user: req.authUser });
  });

  // 6. Patient updates live consulting presence (whenever navigating, updating intake, or selecting specialty)
  app.post('/api/patient/presence', requireAuth('patient'), (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const body = req.body ?? {};
    const existing = liveConsultingPatients.get(user.id);
    const nowIso = new Date().toISOString();

    const updated: LiveConsultingPatient = {
      id: user.id,
      patientName: typeof body.patientName === 'string' && body.patientName.trim() ? body.patientName.trim() : user.name,
      email: user.email,
      age: typeof body.age === 'number' ? body.age : existing?.age ?? user.age,
      weight: typeof body.weight === 'number' ? body.weight : existing?.weight ?? user.weight,
      medicalConditions:
        body.privacyShield === true
          ? ['Confidential (Shared on Consultation)']
          : Array.isArray(body.medicalConditions)
          ? body.medicalConditions.map(String).slice(0, 12)
          : existing?.medicalConditions ?? [],
      knownAllergies:
        body.privacyShield === true
          ? []
          : Array.isArray(body.knownAllergies)
          ? body.knownAllergies.map(String).slice(0, 12)
          : existing?.knownAllergies ?? [],
      consultingSection:
        typeof body.consultingSection === 'string' && body.consultingSection.trim()
          ? body.consultingSection.trim().slice(0, 80)
          : existing?.consultingSection ?? 'General Consultation',
      consultingSpecialty:
        typeof body.consultingSpecialty === 'string' && body.consultingSpecialty.trim()
          ? body.consultingSpecialty.trim().slice(0, 80)
          : existing?.consultingSpecialty,
      status:
        body.status === 'Waiting for Doctor' || body.status === 'In Video Call'
          ? body.status
          : existing?.status === 'Prescribed'
          ? 'Prescribed'
          : 'Logged In · Consulting',
      loggedInAt: existing?.loggedInAt ?? nowIso,
      lastActivityAt: nowIso,
    };

    liveConsultingPatients.set(user.id, updated);
    broadcastToDoctors('live-state', getDoctorSnapshot());
    return res.json({ patient: updated });
  });

  // 7. Patient books a consultation -> immediately syncs to Doctor Portal queue & notifies doctors
  app.post('/api/consultations', requireAuth('patient'), (req: AuthenticatedRequest, res: Response) => {
    const user = req.authUser!;
    const body = req.body ?? {};
    const id = typeof body.ref === 'string' && body.ref.trim() ? body.ref.trim() : `CONS-${Math.floor(1000 + Math.random() * 9000)}`;
    const patientName = typeof body.patientName === 'string' && body.patientName.trim() ? body.patientName.trim() : user.name;
    const age = typeof body.patientAge === 'number' ? body.patientAge : Number(body.patientAge) || user.age || 25;
    const symptom = typeof body.visitReason === 'string' && body.visitReason.trim() ? body.visitReason.trim() : 'Online consultation';
    const specialtyName = typeof body.specialtyName === 'string' ? body.specialtyName.trim() : 'General Medicine';
    const doctorName = typeof body.doctorName === 'string' ? body.doctorName.trim() : 'Dr. Ananya Rao';
    const timeSlot = typeof body.slot === 'string' && body.slot.trim() ? body.slot.trim() : 'Next Available Slot';

    const record: DoctorConsultationRecord = {
      id,
      patientId: user.id,
      patientName,
      age,
      symptom,
      specialtyName,
      doctorName,
      timeSlot,
      status: 'Waiting',
      createdAt: new Date().toISOString(),
    };
    doctorConsultations.unshift(record);

    const timeDisplay = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    patientNotifications.unshift({
      id: `NOTIF-${Date.now()}`,
      patientId: user.id,
      patientName,
      message: `${patientName} (${age}y) booked ${specialtyName} with ${doctorName} (${timeSlot})`,
      timestamp: timeDisplay,
    });
    if (patientNotifications.length > 30) patientNotifications.length = 30;

    const existingLive = liveConsultingPatients.get(user.id);
    if (existingLive) {
      existingLive.status = 'Waiting for Doctor';
      existingLive.consultingSpecialty = specialtyName;
      existingLive.lastActivityAt = new Date().toISOString();
    }

    broadcastToDoctors('live-state', getDoctorSnapshot());
    return res.status(201).json({ consultation: record });
  });

  // 8. Doctor Portal Live State (restricted strictly to doctor role)
  app.get('/api/doctor/live-state', requireAuth('doctor'), (_req: AuthenticatedRequest, res: Response) => {
    return res.json(getDoctorSnapshot());
  });

  // 9. Doctor SSE Real-Time Stream (restricted strictly to doctor role)
  app.get('/api/doctor/events', requireAuth('doctor'), (req: AuthenticatedRequest, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    doctorSseClients.add(res);
    res.write(`event: live-state\ndata: ${JSON.stringify(getDoctorSnapshot())}\n\n`);

    const keepAlive = setInterval(() => {
      try {
        res.write(': ping\n\n');
      } catch {
        clearInterval(keepAlive);
        doctorSseClients.delete(res);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(keepAlive);
      doctorSseClients.delete(res);
    });
  });

  // 10. Doctor accepts a live logged-in patient into consultation queue
  app.post('/api/doctor/accept-patient/:patientId', requireAuth('doctor'), (req: AuthenticatedRequest, res: Response) => {
    const doctor = req.authUser!;
    const { patientId } = req.params;
    const live = liveConsultingPatients.get(patientId);
    if (!live) {
      return res.status(404).json({ error: 'Patient session not found.' });
    }

    live.status = 'In Video Call';
    live.lastActivityAt = new Date().toISOString();

    let existingConsult = doctorConsultations.find(c => c.patientId === patientId && c.status !== 'Completed');
    if (!existingConsult) {
      existingConsult = {
        id: `LIVE-${Math.floor(1000 + Math.random() * 9000)}`,
        patientId: live.id,
        patientName: live.patientName,
        age: live.age || 25,
        symptom: `Live consulting in ${live.consultingSection}${live.consultingSpecialty ? ` (${live.consultingSpecialty})` : ''}`,
        specialtyName: live.consultingSpecialty || 'General Consultation',
        doctorName: doctor.name,
        timeSlot: 'Live Now',
        status: 'In Consultation',
        createdAt: new Date().toISOString(),
      };
      doctorConsultations.unshift(existingConsult);
    } else {
      existingConsult.status = 'In Consultation';
      existingConsult.doctorName = doctor.name;
    }

    broadcastToDoctors('live-state', getDoctorSnapshot());
    return res.json({ consultation: existingConsult, livePatient: live });
  });

  // 11. Doctor updates consultation status / issues digital prescription
  app.patch('/api/doctor/consultations/:id', requireAuth('doctor'), (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const body = req.body ?? {};
    const target = doctorConsultations.find(c => c.id === id);
    if (!target) {
      return res.status(404).json({ error: 'Consultation not found.' });
    }

    if (typeof body.prescription === 'string' && body.prescription.trim()) {
      target.prescription = body.prescription.trim().slice(0, 1000);
      target.status = 'Prescribed';
      if (target.patientId) {
        const live = liveConsultingPatients.get(target.patientId);
        if (live) {
          live.status = 'Prescribed';
          live.lastActivityAt = new Date().toISOString();
        }
      }
    } else if (
      body.status === 'Waiting' ||
      body.status === 'In Consultation' ||
      body.status === 'Prescribed' ||
      body.status === 'Completed'
    ) {
      target.status = body.status;
    }

    broadcastToDoctors('live-state', getDoctorSnapshot());
    return res.json({ consultation: target });
  });

  // Vite dev middleware or production static build
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AarogyaBharat server listening on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
