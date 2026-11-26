import { Doctor, Specialty, Review } from './sampleData';

const FIRST_NAMES_MALE = [
  'Aarav', 'Aditya', 'Ajay', 'Akash', 'Alok', 'Amit', 'Anand', 'Anil', 'Anirudh', 'Ankit',
  'Arjun', 'Arun', 'Arvind', 'Ashish', 'Ashok', 'Atul', 'Bhavesh', 'Brijesh', 'Chandan', 'Chetan',
  'Darshan', 'Deepak', 'Devendra', 'Dhananjay', 'Dheeraj', 'Dinesh', 'Gaurav', 'Gautam', 'Girish', 'Gopal',
  'Govind', 'Harish', 'Harsh', 'Hemant', 'Hitesh', 'Imran', 'Irfan', 'Ishaan', 'Jagdish', 'Jatin',
  'Jayant', 'Jignesh', 'Kailash', 'Kamal', 'Kapil', 'Karan', 'Karthik', 'Kaushik', 'Kiran', 'Kishore',
  'Krishan', 'Kunal', 'Lalit', 'Lokesh', 'Madhav', 'Mahesh', 'Manish', 'Manoj', 'Mayank', 'Mohan',
  'Mohit', 'Mukesh', 'Nagesh', 'Nakul', 'Narendra', 'Naresh', 'Naveen', 'Nikhil', 'Nilesh', 'Nitin',
  'Omkar', 'Pankaj', 'Parag', 'Parth', 'Piyush', 'Pradeep', 'Prakash', 'Pramod', 'Pranav', 'Prashant',
  'Praveen', 'Puneet', 'Raghav', 'Rahul', 'Rajeev', 'Rajendra', 'Rajesh', 'Rakesh', 'Ramesh', 'Ranjan',
  'Rohan', 'Rohit', 'Sachin', 'Sagar', 'Sandeep', 'Sanjay', 'Sanjeev', 'Sanket', 'Santosh', 'Satish',
  'Saurabh', 'Shailendra', 'Shankar', 'Shashank', 'Shekhar', 'Shishir', 'Shubham', 'Siddharth', 'Subhash', 'Sudhir',
  'Suhas', 'Sujit', 'Sumit', 'Sunil', 'Suraj', 'Suresh', 'Surya', 'Tarun', 'Tushar', 'Uday',
  'Umesh', 'Vaibhav', 'Varun', 'Vijay', 'Vikas', 'Vikram', 'Vimal', 'Vinay', 'Vineet', 'Vinod',
  'Vipin', 'Vishal', 'Vivek', 'Yash', 'Yogendra',
];

const FIRST_NAMES_FEMALE = [
  'Aarti', 'Aditi', 'Aishwarya', 'Akanksha', 'Alka', 'Amrita', 'Ananya', 'Anjali', 'Ankita', 'Annapurna',
  'Anshu', 'Anupama', 'Anuradha', 'Aparna', 'Archana', 'Arpita', 'Arundhati', 'Asha', 'Ashwini', 'Ayesha',
  'Bhavana', 'Bhavani', 'Bindu', 'Chaitali', 'Chanda', 'Chhaya', 'Deepa', 'Deepika', 'Deepti', 'Devika',
  'Divya', 'Durga', 'Ekta', 'Farah', 'Farhana', 'Garima', 'Gayatri', 'Geeta', 'Gitanjali', 'Harsha',
  'Heena', 'Hema', 'Indira', 'Indu', 'Ishita', 'Jagruti', 'Jaya', 'Jayshree', 'Jyoti', 'Kajal',
  'Kalpana', 'Kamini', 'Kanchan', 'Kaveri', 'Kavita', 'Keerti', 'Kiran', 'Komal', 'Kriti', 'Kritika',
  'Kumud', 'Lakshmi', 'Lalita', 'Lata', 'Lavanya', 'Leela', 'Madhu', 'Madhuri', 'Malati', 'Malini',
  'Mamta', 'Manisha', 'Manjula', 'Manju', 'Meena', 'Meenakshi', 'Meera', 'Megha', 'Minal', 'Monica',
  'Mrinalini', 'Naina', 'Nandini', 'Nandita', 'Neelam', 'Neelima', 'Neerja', 'Neeta', 'Neha', 'Nidhi',
  'Niharika', 'Nikita', 'Nilima', 'Nirmala', 'Nisha', 'Nivedita', 'Padma', 'Pallavi', 'Parvati', 'Payal',
  'Pooja', 'Poonam', 'Prabha', 'Pragati', 'Pranali', 'Pratibha', 'Preeti', 'Prerna', 'Priya', 'Priyanka',
  'Pushpa', 'Rachna', 'Radha', 'Radhika', 'Ragini', 'Rajni', 'Rakhi', 'Rama', 'Ranjana', 'Rashmi',
  'Rekha', 'Renu', 'Renuka', 'Reshma', 'Revati', 'Richa', 'Riddhi', 'Ritu', 'Rohini', 'Roshni',
  'Ruchi', 'Rukmini', 'Rupali', 'Sadhana', 'Sangeeta', 'Sanjana', 'Sarika', 'Sarita', 'Saroj', 'Savita',
  'Seema', 'Shalini', 'Shanti', 'Sharda', 'Shashi', 'Sheetal', 'Shikha', 'Shilpa', 'Shivani', 'Shobha',
  'Shraddha', 'Shreya', 'Shruti', 'Shubhangi', 'Shweta', 'Simran', 'Smita', 'Sneha', 'Sonal', 'Sonali',
  'Sonia', 'Srividya', 'Subhadra', 'Suchitra', 'Sudha', 'Sujata', 'Sukhada', 'Sulochana', 'Suman', 'Sumitra',
  'Sunaina', 'Sunanda', 'Sunita', 'Supriya', 'Surekha', 'Sushma', 'Swati', 'Tanvi', 'Tara', 'Tejal',
  'Trisha', 'Ujjwala', 'Uma', 'Urmila', 'Usha', 'Vaidehi', 'Vaishali', 'Vandana', 'Varsha', 'Vasudha',
  'Veena', 'Vidya', 'Vijaya', 'Vimala', 'Vinita', 'Yamini', 'Yashoda', 'Zeenat',
];

const LAST_NAMES = [
  'Agarwal', 'Agnihotri', 'Ahuja', 'Apte', 'Awasthi', 'Bajaj', 'Bakshi', 'Bandyopadhyay', 'Banerjee', 'Bansal',
  'Bhatia', 'Bhatnagar', 'Bhatt', 'Bhattacharya', 'Bhosale', 'Chakraborty', 'Chandrasekhar', 'Chatterjee', 'Chaturvedi', 'Chaudhary',
  'Chauhan', 'Chawla', 'Chhabra', 'Chopra', 'Dahiya', 'Dalal', 'Das', 'Dasgupta', 'Dave', 'Desai',
  'Deshmukh', 'Deshpande', 'Devgan', 'Dey', 'Dhar', 'Dhawan', 'Dhillon', 'Dikshit', 'Dixit', 'Dubey',
  'Dutta', 'Dwivedi', 'Gandhi', 'Ganguly', 'Garg', 'Gaur', 'Gautam', 'Ghosal', 'Ghosh', 'Gill',
  'Goel', 'Gokhale', 'Gopalakrishnan', 'Goswami', 'Goyal', 'Grewal', 'Grover', 'Guha', 'Gupta', 'Hegde',
  'Iyer', 'Jain', 'Jaiswal', 'Jha', 'Joshi', 'Kadam', 'Kalra', 'Kamat', 'Kapoor', 'Kapur',
  'Kar', 'Kashyap', 'Kaul', 'Kaur', 'Kaushik', 'Keshari', 'Khan', 'Khanna', 'Khatri', 'Khurana',
  'Kohli', 'Kothari', 'Krishnan', 'Kulkarni', 'Kumar', 'Lahiri', 'Lakshmi', 'Lal', 'Lamba', 'Mahajan',
  'Maheshwari', 'Maiti', 'Majumdar', 'Malhotra', 'Malik', 'Mandal', 'Mathur', 'Meena', 'Mehta', 'Menon',
  'Mishra', 'Mitra', 'Modi', 'Mohan', 'Mohanty', 'Mukherjee', 'Muralidharan', 'Murthy', 'Naidu', 'Nair',
  'Nambiar', 'Nanda', 'Narayanan', 'Natarajan', 'Nayak', 'Nayar', 'Nigam', 'Oberoi', 'Ojha', 'Pai',
  'Pal', 'Panda', 'Pandey', 'Pandit', 'Panigrahi', 'Pant', 'Parashar', 'Parekh', 'Parikh', 'Patel',
  'Pathak', 'Patil', 'Patnaik', 'Pawar', 'Pillai', 'Poddar', 'Pradhan', 'Prakash', 'Prasad', 'Purohit',
  'Qureshi', 'Raghavan', 'Rai', 'Rajagopal', 'Rajan', 'Rajput', 'Raju', 'Ramachandran', 'Raman', 'Ramaswamy',
  'Rana', 'Ranawat', 'Rao', 'Rastogi', 'Rathod', 'Rathore', 'Rawat', 'Ray', 'Reddy', 'Roy',
  'Sachdeva', 'Saha', 'Sahni', 'Sahu', 'Saini', 'Saksena', 'Saluja', 'Samanta', 'Sandhu', 'Sanghvi',
  'Sanyal', 'Saraswat', 'Sarin', 'Sarkar', 'Sarma', 'Sastry', 'Sathyanarayanan', 'Satpathy', 'Sawant', 'Saxena',
  'Sehgal', 'Sen', 'Sengupta', 'Seth', 'Sethi', 'Shah', 'Shankar', 'Sharma', 'Shastri', 'Sheikh',
  'Shenoy', 'Shetty', 'Shinde', 'Shukla', 'Siddiqui', 'Singh', 'Singhal', 'Singhania', 'Singhvi', 'Sinha',
  'Solanki', 'Soni', 'Sood', 'Srinivasan', 'Srivastava', 'Subramanian', 'Sundaram', 'Suri', 'Swaminathan', 'Talwar',
  'Tandon', 'Thakur', 'Thapar', 'Tiwari', 'Tomar', 'Tripathi', 'Trivedi', 'Tyagi', 'Upadhyay', 'Vaidya',
  'Varma', 'Vashisht', 'Venkataraman', 'Venkatesh', 'Verma', 'Vij', 'Vishwakarma', 'Vohra', 'Vyas', 'Wadhwa',
  'Wagh', 'Yadav', 'Zaveri',
];

const REGIONAL_LANGUAGES = [
  'Hindi', 'Marathi', 'Gujarati', 'Punjabi', 'Tamil', 'Telugu', 'Kannada',
  'Malayalam', 'Bengali', 'Odia', 'Assamese', 'Urdu', 'Sanskrit', 'Konkani',
  'Bhojpuri', 'Mewari', 'Marwari',
];

const TIME_SLOTS = [
  'Today, 10:30 AM', 'Today, 11:45 AM', 'Today, 1:15 PM', 'Today, 2:30 PM',
  'Today, 3:45 PM', 'Today, 4:30 PM', 'Today, 5:15 PM', 'Today, 6:30 PM',
  'Today, 7:15 PM', 'Tomorrow, 9:30 AM', 'Tomorrow, 10:45 AM', 'Tomorrow, 12:00 PM',
  'Tomorrow, 2:15 PM', 'Tomorrow, 4:00 PM', 'Tomorrow, 5:30 PM',
];

const QUALIFICATION_TEMPLATES: Record<string, string[]> = {
  'general-medicine': ['MBBS, MD (General Medicine)', 'MBBS, DNB (Family Medicine)', 'MBBS, MD (Internal Medicine)'],
  'cardiology': ['MBBS, MD, DM (Cardiology)', 'MBBS, MD, DNB (Cardiology)', 'MBBS, MD, FACC (Cardiology)'],
  'pediatrics': ['MBBS, MD (Pediatrics)', 'MBBS, MD (Pediatrics), DCH', 'MBBS, DNB (Pediatrics)'],
  'dermatology': ['MBBS, MD (Dermatology)', 'MBBS, DVD, MD (DVL)', 'MBBS, DNB (Dermatology)'],
  'gynecology': ['MBBS, MS (Obstetrics & Gynecology)', 'MBBS, DGO, DNB (OB/GYN)', 'MBBS, MD (OB/GYN), FICOG'],
  'orthopedics': ['MBBS, MS (Orthopedics)', 'MBBS, DNB (Orthopedic Surgery)', 'MBBS, MS (Ortho), M.Ch'],
  'psychiatry': ['MBBS, MD (Psychiatry)', 'MBBS, DPM, MD (Psychiatry)', 'MBBS, DNB (Psychiatry)'],
  'oncology': ['MBBS, MD, DM (Medical Oncology)', 'MBBS, MD, DNB (Oncology)', 'MBBS, MS, M.Ch (Surgical Oncology)'],
  'allergy-immunology': ['MBBS, MD (Allergy & Clinical Immunology)', 'MBBS, MD, DM (Clinical Immunology)', 'MBBS, DAA (Allergy & Asthma)'],
  'geriatrics': ['MBBS, MD (Geriatric Medicine)', 'MBBS, MD (Medicine), PGDGM', 'MBBS, DNB (Geriatrics)'],
  'infectious-disease': ['MBBS, MD, Fellowship (Infectious Diseases)', 'MBBS, MD, DM (Infectious Disease)', 'MBBS, MD (Tropical Medicine)'],
  'sleep-medicine': ['MBBS, MD, Fellowship (Sleep Medicine)', 'MBBS, MD (Pulmonary & Sleep Med)', 'MBBS, D.Sleep Med'],
  'sports-medicine': ['MBBS, MD (Sports Medicine)', 'MBBS, MS (Ortho), Dip. Sports Med', 'MBBS, DSM (Sports Medicine)'],
  'physiatry': ['MBBS, MD (PMR - Physical Medicine & Rehab)', 'MBBS, DNB (PMR)', 'MBBS, MD (Rehabilitation Med)'],
  'neurology': ['MBBS, MD, DM (Neurology)', 'MBBS, MD, DNB (Neurology)', 'MBBS, MS, M.Ch (Neurosurgery)'],
  'endocrinology': ['MBBS, MD, DM (Endocrinology)', 'MBBS, MD, DNB (Endocrinology)', 'MBBS, MD (Endocrine & Metabolism)'],
  'gastroenterology': ['MBBS, MD, DM (Gastroenterology)', 'MBBS, MD, DNB (Gastroenterology)', 'MBBS, MS, M.Ch (Surgical Gastro)'],
  'nephrology': ['MBBS, MD, DM (Nephrology)', 'MBBS, MD, DNB (Nephrology)', 'MBBS, MD (Renal Medicine)'],
  'pulmonology': ['MBBS, MD (Pulmonary Medicine), FCCP', 'MBBS, MD, DM (Pulmonary & Critical Care)', 'MBBS, DNB (Respiratory Medicine)'],
  'ophthalmology': ['MBBS, MS (Ophthalmology)', 'MBBS, DO, DNB (Ophthalmology)', 'MBBS, MS (Ophthalmology), FICO'],
  'ent': ['MBBS, MS (ENT / Otolaryngology)', 'MBBS, DLO, DNB (ENT)', 'MBBS, MS (ENT & Head Neck Surgery)'],
  'urology': ['MBBS, MS, M.Ch (Urology)', 'MBBS, MS, DNB (Genitourinary Surgery)', 'MBBS, MS (Urology)'],
  'rheumatology': ['MBBS, MD, DM (Clinical Immunology & Rheumatology)', 'MBBS, MD, Fellowship (Rheumatology)', 'MBBS, DNB (Rheumatology)'],
  'ayurveda': ['BAMS, MD (Ayurveda - Kayachikitsa)', 'BAMS, MS (Ayurveda)', 'BAMS, PhD (Ayurveda Rasashastra)'],
  'hematology': ['MBBS, MD, DM (Clinical Hematology)', 'MBBS, MD, DNB (Hematology)', 'MBBS, MD (Hematopathology)'],
  'hepatology': ['MBBS, MD, DM (Hepatology)', 'MBBS, MD, DNB (Hepatology & Liver Care)', 'MBBS, MD, Fellowship (Liver Transplant)'],
  'plastic-surgery': ['MBBS, MS, M.Ch (Plastic & Reconstructive Surgery)', 'MBBS, MS, DNB (Plastic Surgery)', 'MBBS, MS, M.Ch (Burns & Reconstructive)'],
  'vascular-surgery': ['MBBS, MS, M.Ch (Vascular Surgery)', 'MBBS, MS, DNB (Peripheral Vascular Surgery)', 'MBBS, MS (Endovascular Surgery)'],
  'nuclear-medicine': ['MBBS, MD (Nuclear Medicine)', 'MBBS, DRM, DNB (Nuclear Medicine)', 'MBBS, MD (PET-CT & Theranostics)'],
  'pain-palliative': ['MBBS, MD, PDCC (Pain & Palliative Medicine)', 'MBBS, MD (Anesthesiology & Pain Care)', 'MBBS, DNB (Palliative Care)'],
  'neonatology': ['MBBS, MD (Pediatrics), DM (Neonatology)', 'MBBS, MD, Fellowship (NICU & Neonatology)', 'MBBS, DNB (Neonatology)'],
  'clinical-nutrition': ['MBBS, MD, PG Dip (Clinical Nutrition)', 'M.Sc, PhD (Clinical Nutrition & Dietetics)', 'MBBS, Fellowship (Medical Nutrition Therapy)'],
};

const FEE_RANGES: Record<string, [number, number]> = {
  'general-medicine': [250, 450],
  'ayurveda': [250, 450],
  'clinical-nutrition': [300, 550],
  'pediatrics': [300, 550],
  'dermatology': [350, 600],
  'ent': [350, 600],
  'ophthalmology': [350, 600],
  'geriatrics': [350, 650],
  'pain-palliative': [400, 700],
  'gynecology': [400, 700],
  'orthopedics': [450, 750],
  'physiatry': [400, 650],
  'sports-medicine': [450, 800],
  'sleep-medicine': [450, 750],
  'allergy-immunology': [450, 750],
  'infectious-disease': [450, 750],
  'pulmonology': [500, 800],
  'psychiatry': [500, 850],
  'endocrinology': [550, 850],
  'gastroenterology': [550, 900],
  'urology': [550, 900],
  'rheumatology': [550, 900],
  'nephrology': [600, 950],
  'neonatology': [550, 900],
  'hematology': [600, 950],
  'hepatology': [650, 1000],
  'neurology': [650, 1100],
  'cardiology': [600, 1100],
  'oncology': [700, 1200],
  'nuclear-medicine': [700, 1200],
  'vascular-surgery': [650, 1150],
  'plastic-surgery': [700, 1300],
};

const REVIEW_COMMENTS = [
  'Thorough evaluation and explained every medicine clearly without rushing.',
  'Kind, empathetic listener who provided a practical treatment and recovery plan.',
  'Minimal waiting time on video call and clear follow-up instructions.',
  'Answered all family questions patiently and avoided unnecessary diagnostic tests.',
  'Very transparent guidance on diet, lifestyle, and prescription precautions.',
  'Spot-on diagnosis and noticeable relief within 48 hours of starting treatment.',
  'Checked drug interactions carefully with existing medications. Highly trustworthy.',
  'Gentle bedside manner and clear communication in our preferred language.',
];

const REVIEW_AUTHORS = [
  'Ananya S.', 'Rohan K.', 'Meenakshi V.', 'Suresh P.', 'Farhan A.', 'Gurpreet K.',
  'Devika N.', 'Jignesh M.', 'Kavita B.', 'Prashant D.', 'Nandini R.', 'Vikram T.',
];

function seededHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Deterministically ensures EVERY specialty in `specialties` has at least `minPerSpecialty` doctors (default 50).
 * Curated `baseDoctors` appear first in each specialty; generated fictional Indian doctors fill the rest.
 */
export function generateDoctorsForSpecialties(
  baseDoctors: Doctor[],
  specialties: Specialty[],
  minPerSpecialty = 50
): Doctor[] {
  const result: Doctor[] = [];

  for (let sIdx = 0; sIdx < specialties.length; sIdx++) {
    const spec = specialties[sIdx];
    const existing = baseDoctors.filter(d => d.specialtyId === spec.id);
    result.push(...existing);

    const needed = Math.max(0, minPerSpecialty - existing.length);
    const quals = QUALIFICATION_TEMPLATES[spec.id] || ['MBBS, MD (Specialist)'];
    const [minFee, maxFee] = FEE_RANGES[spec.id] || [400, 750];

    for (let i = 0; i < needed; i++) {
      const idx = existing.length + i + 1;
      const seed = seededHash(`${spec.id}-${idx}`);
      const isFemale = (seed + i) % 2 === 0;
      const firstPool = isFemale ? FIRST_NAMES_FEMALE : FIRST_NAMES_MALE;
      const firstName = firstPool[(seed + i * 7 + sIdx * 13) % firstPool.length];
      const lastName = LAST_NAMES[(seed * 3 + i * 11 + sIdx * 19) % LAST_NAMES.length];
      const prefix = spec.id === 'ayurveda' && i % 3 === 0 ? 'Vaidya' : 'Dr.';
      const fullName = `${prefix} ${firstName} ${lastName}`;

      const qual = quals[(seed + i) % quals.length];
      const experienceYears = 5 + ((seed + i * 3) % 24); // 5 to 28 yrs
      const feeSpan = Math.max(50, maxFee - minFee);
      const rawFee = minFee + ((seed % Math.floor(feeSpan / 50 + 1)) * 50);
      const consultationFee = Math.min(maxFee, Math.max(minFee, rawFee));
      const ratingRaw = 4.4 + (((seed + i * 5) % 6) * 0.1);
      const rating = Math.round(ratingRaw * 10) / 10;
      const reviewCount = 45 + ((seed + i * 17) % 420);

      const primaryReg = REGIONAL_LANGUAGES[(seed + sIdx + i) % REGIONAL_LANGUAGES.length];
      const secondaryReg = REGIONAL_LANGUAGES[(seed + sIdx * 5 + i + 3) % REGIONAL_LANGUAGES.length];
      const languages = Array.from(new Set(['English', 'Hindi', primaryReg, ...(i % 3 === 0 ? [secondaryReg] : [])]));

      const reviews: Review[] = [
        {
          id: `rev-${spec.id}-${idx}-1`,
          rating: rating >= 4.7 ? 5 : 4,
          comment: REVIEW_COMMENTS[(seed + i) % REVIEW_COMMENTS.length],
          date: `2026-10-${String(10 + ((seed + i) % 19)).padStart(2, '0')}`,
          author: REVIEW_AUTHORS[(seed + i * 3) % REVIEW_AUTHORS.length],
        },
        {
          id: `rev-${spec.id}-${idx}-2`,
          rating: 5,
          comment: REVIEW_COMMENTS[(seed + i + 4) % REVIEW_COMMENTS.length],
          date: `2026-11-${String(1 + ((seed + i) % 10)).padStart(2, '0')}`,
          author: REVIEW_AUTHORS[(seed + i * 5 + 2) % REVIEW_AUTHORS.length],
        },
      ];

      result.push({
        id: `doc-${spec.id}-${idx}`,
        name: fullName,
        qualification: qual,
        specialtyId: spec.id,
        specialtyName: spec.name,
        experienceYears,
        consultationFee,
        nextSlot: TIME_SLOTS[(seed + i * 2) % TIME_SLOTS.length],
        rating,
        reviewCount,
        languages,
        reviews,
      });
    }
  }

  return result;
}
