import { Router, type IRouter } from "express";
import { db, coursesTable } from "@workspace/db";
import { sql } from "drizzle-orm";
import { GetRoadmapResponse, ListCareerStatsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

// Static career roadmap nodes and edges (from the reference images)
const ROADMAP_DATA = {
  nodes: [
    // Root
    { id: "ssc", type: "input", label: "10th (S.S.C.)", category: "root", description: "Secondary School Certificate — the starting point for all career paths", x: 900, y: 0 },

    // Direct after 10th
    { id: "eng_diploma", type: "default", label: "Engineering Diploma", category: "direct", description: "3-year diploma in engineering. Leads to Degree Engineering (B.E.)", x: 0, y: 220 },
    { id: "iti", type: "default", label: "ITI Courses", category: "direct", description: "Industrial Training Institute: Fitter, Welder, Machinist, Stenographer, Diesel Mechanic (2 years)", x: 250, y: 220 },
    { id: "bank_clerk", type: "default", label: "Bank / Insurance Clerical", category: "direct", description: "Bank and insurance clerical jobs after 10th through competitive exams", x: 500, y: 220 },
    { id: "mlts", type: "default", label: "Medical Lab Technician (MLT)", category: "direct", description: "2-3 year certificate course. Leads to lab technician roles in hospitals", x: 750, y: 220 },
    { id: "various_diploma", type: "default", label: "Various Diploma Courses", category: "direct", description: "Interior Design, Stenography, Beauty Culture, Garment Technology, Private Secretary Practice", x: 1050, y: 220 },
    { id: "ms_cit", type: "default", label: "MS-CIT / Data Entry", category: "direct", description: "Microsoft's computer literacy course and data entry operator training", x: 1300, y: 220 },

    // 12th HSC
    { id: "hsc", type: "default", label: "12th (H.S.C.)", category: "stream", description: "Higher Secondary Certificate — gateway to degree courses and professional careers", x: 900, y: 220 },

    // 12th Streams
    { id: "commerce", type: "default", label: "12th Commerce", category: "stream", description: "Commerce stream: Accountancy, Economics, Business Studies, Mathematics/Statistics", x: 100, y: 460 },
    { id: "arts", type: "default", label: "12th Arts / Humanities", category: "stream", description: "Arts stream: History, Geography, Political Science, Psychology, Languages", x: 500, y: 460 },
    { id: "science_pcm", type: "default", label: "12th Science (PCM)", category: "stream", description: "Physics, Chemistry, Mathematics — Engineering & Technology pathway", x: 900, y: 460 },
    { id: "science_pcb", type: "default", label: "12th Science (PCB)", category: "stream", description: "Physics, Chemistry, Biology — Medicine & Allied Health Sciences pathway", x: 1350, y: 460 },
    { id: "pcat", type: "default", label: "12th PCAT (Any Stream)", category: "stream", description: "Professional Careers After 12th — open to students from all streams", x: 1800, y: 460 },

    // Degrees from Commerce
    { id: "bcom", type: "default", label: "B.Com", category: "degree", description: "Bachelor of Commerce (3 years). Leads to banking, accounting, finance careers.\nProfessions: Accountant, Auditor, Tax Consultant, Banker", x: 0, y: 720 },
    { id: "bba", type: "default", label: "BBA", category: "degree", description: "Bachelor of Business Administration (3 years).\nProfessions: Manager, HR, Marketing Executive, Entrepreneur", x: 160, y: 720 },
    { id: "bca", type: "default", label: "BCA", category: "degree", description: "Bachelor of Computer Applications (3 years).\nProfessions: Software Developer, IT Manager, Systems Analyst", x: 320, y: 720 },
    { id: "ca", type: "default", label: "CA (Chartered Accountant)", category: "degree", description: "Chartered Accountancy via ICAI (4.5–5 years).\nProfessions: Chartered Accountant, Finance Director, Tax Expert", x: 480, y: 720 },
    { id: "cs", type: "default", label: "CS (Company Secretary)", category: "degree", description: "Company Secretaryship via ICSI (3 years).\nProfessions: Company Secretary, Legal Compliance Officer", x: 640, y: 720 },

    // Degrees from Arts
    { id: "ba", type: "default", label: "BA (Bachelor of Arts)", category: "degree", description: "Bachelor of Arts (3 years) in various specializations.\nProfessions: Teacher, Journalist, Social Worker, Civil Servant", x: 440, y: 940 },
    { id: "llb_arts", type: "default", label: "LLB (Law)", category: "degree", description: "Bachelor of Legislative Law (3 years after graduation).\nProfessions: Lawyer, Advocate, Judge, Legal Advisor", x: 620, y: 940 },
    { id: "bjmc", type: "default", label: "BJMC / Mass Communication", category: "degree", description: "Bachelor of Journalism & Mass Communication (3 years).\nProfessions: Journalist, Reporter, Editor, PR Specialist", x: 800, y: 940 },
    { id: "fashion", type: "default", label: "Fashion Designing Diploma", category: "degree", description: "Fashion Design program (2–3 years).\nProfessions: Fashion Designer, Stylist, Textile Designer", x: 980, y: 940 },

    // Degrees from Science PCM
    { id: "btech", type: "default", label: "B.Tech / B.E.", category: "degree", description: "Bachelor of Technology / Engineering (4 years). Top: IITs, NITs.\nBranches: CS, Mechanical, Civil, Electrical, Electronics\nProfessions: Engineer, Scientist, Architect, Naval Officer", x: 760, y: 720 },
    { id: "barch", type: "default", label: "B.Arch", category: "degree", description: "Bachelor of Architecture (5 years).\nProfessions: Architect, Town Planner, Interior Designer, Urban Designer", x: 940, y: 720 },
    { id: "bsc_pcm", type: "default", label: "B.Sc (PCM)", category: "degree", description: "Bachelor of Science in Physics/Chemistry/Maths (3 years).\nProfessions: Scientist, Mathematician, Statistician, Researcher", x: 1120, y: 720 },
    { id: "bpharma_pcm", type: "default", label: "B.Pharma", category: "degree", description: "Bachelor of Pharmacy (4 years).\nProfessions: Pharmacist, Drug Researcher, Quality Control Analyst", x: 1300, y: 720 },
    { id: "nda", type: "default", label: "NDA / Defence", category: "degree", description: "National Defence Academy (3 years) + service training.\nProfessions: Army Officer, Naval Officer, Air Force Pilot", x: 1480, y: 720 },

    // Degrees from Science PCB
    { id: "mbbs", type: "default", label: "MBBS", category: "degree", description: "Bachelor of Medicine & Bachelor of Surgery (5.5 years).\nProfessions: Doctor, Surgeon, Cardiologist, Dermatologist, Endocrinologist", x: 1300, y: 940 },
    { id: "bds", type: "default", label: "BDS (Dental Surgery)", category: "degree", description: "Bachelor of Dental Surgery (5 years).\nProfessions: Dentist, Oral Surgeon, Orthodontist", x: 1480, y: 940 },
    { id: "bsc_nursing", type: "default", label: "B.Sc Nursing", category: "degree", description: "Bachelor of Science in Nursing (4 years).\nProfessions: Registered Nurse, Nursing Manager, Healthcare Administrator", x: 1660, y: 940 },
    { id: "bams", type: "default", label: "BAMS / BHMS", category: "degree", description: "Ayurvedic/Homeopathic Medicine & Surgery (5.5 years).\nProfessions: Ayurvedic Doctor, Homeopathic Practitioner, Naturopath", x: 1840, y: 940 },
    { id: "bpharma_pcb", type: "default", label: "B.Pharma / BMLT", category: "degree", description: "Pharmacy (4 years) or Medical Lab Technology (3 years).\nProfessions: Pharmacist, Lab Technician, Pathologist", x: 2020, y: 940 },

    // PCAT Degrees
    { id: "law_pcat", type: "default", label: "BA/B.Sc/B.Com LLB", category: "degree", description: "Integrated Law degrees (5 years) — open to all streams.\nProfessions: Litigator, Advocate, Judge, Legal Consultant, Social Activist", x: 1680, y: 720 },
    { id: "hotel_mgmt", type: "default", label: "Hotel Management", category: "degree", description: "B.Sc Hospitality & Hotel Administration (3–4 years).\nProfessions: Hotelier, Chef, Travel Manager, Front Office Manager, Air Crew", x: 1880, y: 720 },
    { id: "bba_mgmt", type: "default", label: "BBA / BMS (Management)", category: "degree", description: "Business Administration / Management Studies (3 years).\nProfessions: Executive, Manager, HR Specialist, Entrepreneur", x: 2080, y: 720 },
    { id: "mass_comm", type: "default", label: "Mass Communication", category: "degree", description: "BMM/BJMC/BA Journalism (3 years).\nProfessions: Journalist, Anchor, PR Specialist, Content Writer, Director", x: 2280, y: 720 },
    { id: "design_arts", type: "default", label: "Design / Fine Arts", category: "degree", description: "B.Des / BFA / BVA (3 years).\nProfessions: Graphic Designer, Animator, Exhibition Designer, Art Director", x: 2480, y: 720 },

    // Career outcomes (representative sample)
    { id: "career_engineer", type: "output", label: "Engineer / Scientist", category: "career", description: "Top employers: ISRO, DRDO, TCS, Infosys, L&T, Wipro, Tata Motors", x: 760, y: 1160 },
    { id: "career_doctor", type: "output", label: "Doctor / Medical", category: "career", description: "Government hospitals, private practice, AIIMS, specialty clinics, research", x: 1480, y: 1160 },
    { id: "career_legal", type: "output", label: "Lawyer / Legal", category: "career", description: "Supreme Court, High Courts, law firms, corporate legal departments, NGOs", x: 540, y: 1160 },
    { id: "career_finance", type: "output", label: "Finance / Banking", category: "career", description: "SBI, HDFC, ICICI, RBI, SEBI, CA firms, Big 4 accounting firms", x: 160, y: 1160 },
    { id: "career_media", type: "output", label: "Media / Communication", category: "career", description: "Times of India, NDTV, Zee News, advertising agencies, PR firms, OTT platforms", x: 980, y: 1160 },
    { id: "career_hotel", type: "output", label: "Hospitality / Tourism", category: "career", description: "Taj Hotels, Marriott, airline cabin crew, cruise lines, tourism industry", x: 1880, y: 1160 },
    { id: "career_design", type: "output", label: "Design / Creative", category: "career", description: "Design studios, advertising, fashion houses, product companies, animation studios", x: 2380, y: 1160 },
    { id: "career_defence", type: "output", label: "Defence / Government", category: "career", description: "Indian Army, Navy, Air Force, IPS, IAS, state government services", x: 1200, y: 1160 },
  ],
  edges: [
    // 10th → Direct options
    { id: "e-ssc-eng", source: "ssc", target: "eng_diploma", label: "3 yrs" },
    { id: "e-ssc-iti", source: "ssc", target: "iti", label: "2 yrs" },
    { id: "e-ssc-bank", source: "ssc", target: "bank_clerk", label: "exam" },
    { id: "e-ssc-mlts", source: "ssc", target: "mlts", label: "2 yrs" },
    { id: "e-ssc-diploma", source: "ssc", target: "various_diploma", label: "1-2 yrs" },
    { id: "e-ssc-cit", source: "ssc", target: "ms_cit", label: "6 mths" },
    // 10th → 12th
    { id: "e-ssc-hsc", source: "ssc", target: "hsc", label: "2 yrs" },
    // 12th → Streams
    { id: "e-hsc-com", source: "hsc", target: "commerce", label: null },
    { id: "e-hsc-arts", source: "hsc", target: "arts", label: null },
    { id: "e-hsc-pcm", source: "hsc", target: "science_pcm", label: null },
    { id: "e-hsc-pcb", source: "hsc", target: "science_pcb", label: null },
    { id: "e-hsc-pcat", source: "hsc", target: "pcat", label: "any stream" },
    // Commerce → Degrees
    { id: "e-com-bcom", source: "commerce", target: "bcom", label: "3 yrs" },
    { id: "e-com-bba", source: "commerce", target: "bba", label: "3 yrs" },
    { id: "e-com-bca", source: "commerce", target: "bca", label: "3 yrs" },
    { id: "e-com-ca", source: "commerce", target: "ca", label: "4.5 yrs" },
    { id: "e-com-cs", source: "commerce", target: "cs", label: "3 yrs" },
    // Arts → Degrees
    { id: "e-arts-ba", source: "arts", target: "ba", label: "3 yrs" },
    { id: "e-arts-llb", source: "arts", target: "llb_arts", label: "3+3 yrs" },
    { id: "e-arts-bjmc", source: "arts", target: "bjmc", label: "3 yrs" },
    { id: "e-arts-fashion", source: "arts", target: "fashion", label: "2 yrs" },
    // PCM → Degrees
    { id: "e-pcm-btech", source: "science_pcm", target: "btech", label: "4 yrs" },
    { id: "e-pcm-barch", source: "science_pcm", target: "barch", label: "5 yrs" },
    { id: "e-pcm-bsc", source: "science_pcm", target: "bsc_pcm", label: "3 yrs" },
    { id: "e-pcm-pharma", source: "science_pcm", target: "bpharma_pcm", label: "4 yrs" },
    { id: "e-pcm-nda", source: "science_pcm", target: "nda", label: "3 yrs" },
    // PCB → Degrees
    { id: "e-pcb-mbbs", source: "science_pcb", target: "mbbs", label: "5.5 yrs" },
    { id: "e-pcb-bds", source: "science_pcb", target: "bds", label: "5 yrs" },
    { id: "e-pcb-nursing", source: "science_pcb", target: "bsc_nursing", label: "4 yrs" },
    { id: "e-pcb-bams", source: "science_pcb", target: "bams", label: "5.5 yrs" },
    { id: "e-pcb-pharma", source: "science_pcb", target: "bpharma_pcb", label: "4 yrs" },
    // PCAT → Degrees
    { id: "e-pcat-law", source: "pcat", target: "law_pcat", label: "5 yrs" },
    { id: "e-pcat-hotel", source: "pcat", target: "hotel_mgmt", label: "3-4 yrs" },
    { id: "e-pcat-bba", source: "pcat", target: "bba_mgmt", label: "3 yrs" },
    { id: "e-pcat-media", source: "pcat", target: "mass_comm", label: "3 yrs" },
    { id: "e-pcat-design", source: "pcat", target: "design_arts", label: "3 yrs" },
    // Degrees → Careers
    { id: "e-btech-career", source: "btech", target: "career_engineer", label: null },
    { id: "e-bsc-career", source: "bsc_pcm", target: "career_engineer", label: null },
    { id: "e-mbbs-career", source: "mbbs", target: "career_doctor", label: null },
    { id: "e-bds-career", source: "bds", target: "career_doctor", label: null },
    { id: "e-nursing-career", source: "bsc_nursing", target: "career_doctor", label: null },
    { id: "e-bams-career", source: "bams", target: "career_doctor", label: null },
    { id: "e-llb-career", source: "llb_arts", target: "career_legal", label: null },
    { id: "e-law-career", source: "law_pcat", target: "career_legal", label: null },
    { id: "e-bcom-career", source: "bcom", target: "career_finance", label: null },
    { id: "e-ca-career", source: "ca", target: "career_finance", label: null },
    { id: "e-bjmc-career", source: "bjmc", target: "career_media", label: null },
    { id: "e-mass-career", source: "mass_comm", target: "career_media", label: null },
    { id: "e-hotel-career", source: "hotel_mgmt", target: "career_hotel", label: null },
    { id: "e-design-career", source: "design_arts", target: "career_design", label: null },
    { id: "e-fashion-career", source: "fashion", target: "career_design", label: null },
    { id: "e-nda-career", source: "nda", target: "career_defence", label: null },
    { id: "e-bba-career", source: "bba", target: "career_finance", label: null },
    { id: "e-bbamgmt-career", source: "bba_mgmt", target: "career_finance", label: null },
  ],
};

router.get("/roadmap", async (req, res): Promise<void> => {
  res.json(GetRoadmapResponse.parse(ROADMAP_DATA));
});

router.get("/career-stats", async (req, res): Promise<void> => {
  const rows = await db
    .select({
      stream: coursesTable.stream,
      courseCount: sql<number>`cast(count(*) as int)`,
      professions: sql<string>`string_agg(distinct professions, '|||')`,
    })
    .from(coursesTable)
    .groupBy(coursesTable.stream)
    .orderBy(coursesTable.stream);

  const stats = rows.map((r) => {
    // Extract unique top professions from the aggregated string
    const allProfessions = (r.professions || "")
      .split("|||")
      .flatMap((p) => p.split(","))
      .map((p) => p.trim())
      .filter(Boolean);
    const unique = [...new Set(allProfessions)].slice(0, 6);
    return {
      stream: r.stream,
      courseCount: r.courseCount,
      topProfessions: unique,
    };
  });

  res.json(ListCareerStatsResponse.parse(stats));
});

export default router;
