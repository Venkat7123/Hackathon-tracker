// Generates realistic MOCK events (fictional names/links) for UI design work.
// These are NOT real hackathons. Run: node scripts/gen-mock.mjs > data/mock-hackathons.json
const mk = (o) => ({
  venue: null,
  teamSize: "1–4",
  eligibility: "UG and PG students",
  prizes: null,
  themes: [],
  source: "mock",
  firstSeen: "2026-11-20",
  lastUpdated: "2026-11-20",
  lastVerified: "2026-12-01",
  status: "open",
  state: null,
  city: null,
  ...o,
  fee: { currency: "INR", perTeam: true, notes: null, ...o.fee },
  registrationUrl: `https://example.com/register/${o.id}`,
  sourceUrl: `https://example.com/events/${o.id}`,
});

const list = [
  // Tier 1: Tamil Nadu, offline / hybrid
  mk({ id: "ceg-guindy-codeathon-2026", name: "Guindy Codeathon 2026", organizer: "CEG, Anna University", type: "hackathon", mode: "offline", state: "Tamil Nadu", city: "Chennai", venue: "Vivekananda Auditorium, CEG Campus", fee: { amount: 0 }, registrationDeadline: "2026-12-01", startDate: "2026-12-12", endDate: "2026-12-13", prizes: "₹1,50,000 pool", themes: ["Smart cities", "Healthcare", "Open innovation"], teamSize: "2–4" }),
  mk({ id: "psg-tech-build-sprint-2026", name: "PSG Build Sprint", organizer: "PSG College of Technology", type: "hackathon", mode: "hybrid", state: "Tamil Nadu", city: "Coimbatore", venue: "PSG Tech, Peelamedu", fee: { amount: 300, notes: "Refunded to finalists" }, registrationDeadline: "2026-12-03", startDate: "2026-12-19", endDate: "2026-12-20", prizes: "₹80,000 + internship interviews", themes: ["Manufacturing", "IoT"], firstSeen: "2026-12-01", lastUpdated: "2026-12-01" }),
  mk({ id: "ssn-ideathon-climate-2026", name: "SSN Ideathon: Climate Edition", organizer: "SSN College of Engineering", type: "ideathon", mode: "offline", state: "Tamil Nadu", city: "Chennai", venue: "SSN Campus, Kalavakkam", fee: { amount: 200 }, registrationDeadline: "2026-12-06", startDate: "2026-12-14", endDate: "2026-12-14", prizes: "₹40,000", themes: ["Climate", "Water", "Energy"], teamSize: "1–3", lastUpdated: "2026-11-30" }),
  mk({ id: "startuptn-innovate-madurai-2027", name: "Innovate Madurai", organizer: "StartupTN", type: "hackathon", mode: "offline", state: "Tamil Nadu", city: "Madurai", venue: "Thiagarajar College of Engineering", fee: { amount: 0 }, registrationDeadline: "2026-12-15", startDate: "2027-01-09", endDate: "2027-01-10", prizes: "₹3,00,000 + incubation", themes: ["Agritech", "Rural fintech"], eligibility: "Students and early-stage founders", source: "govt" }),
  mk({ id: "nit-trichy-pragyan-hack-2027", name: "Pragyan Hack 2027", organizer: "NIT Tiruchirappalli", type: "hackathon", mode: "hybrid", state: "Tamil Nadu", city: "Tiruchirappalli", fee: { amount: 500, notes: "Includes food and stay" }, registrationDeadline: "2027-01-05", startDate: "2027-02-20", endDate: "2027-02-22", prizes: "₹2,00,000 pool", themes: ["AI", "Robotics", "Web3"], firstSeen: "2026-11-30", lastUpdated: "2026-11-30" }),
  mk({ id: "vit-vellore-codefest-2027", name: "VIT CodeFest", organizer: "VIT Vellore", type: "coding-contest", mode: "offline", state: "Tamil Nadu", city: "Vellore", fee: { amount: 150, perTeam: false }, registrationDeadline: null, startDate: "2027-01-18", endDate: "2027-01-18", themes: ["DSA", "Competitive programming"], teamSize: "Individual" }),
  // Tier 2: online
  mk({ id: "moe-smart-india-hackathon-2026", name: "Smart India Hackathon 2026", organizer: "Ministry of Education", type: "hackathon", mode: "online", fee: { amount: 0 }, registrationDeadline: "2026-12-04", startDate: "2027-01-15", endDate: "2027-03-30", prizes: "₹1,00,000 per problem statement", themes: ["Government problem statements", "Hardware", "Software"], teamSize: "6", source: "govt" }),
  mk({ id: "devfolio-builders-week-2026", name: "Builders Week India", organizer: "Devfolio", type: "hackathon", mode: "online", fee: { amount: 0 }, registrationDeadline: "2026-12-10", startDate: "2026-12-11", endDate: "2026-12-18", prizes: "$10,000 in prizes", themes: ["Web3", "AI agents"], eligibility: "Open to all", source: "devfolio", firstSeen: "2026-12-01", lastUpdated: "2026-12-01" }),
  mk({ id: "unstop-finfirst-ideathon-2027", name: "FinFirst Ideathon", organizer: "Indian Bank Innovation Lab", type: "ideathon", mode: "online", fee: { amount: 0 }, registrationDeadline: "2026-12-20", startDate: "2027-01-05", endDate: "2027-01-25", prizes: "₹5,00,000 + pre-placement interviews", themes: ["UPI", "Financial inclusion"], teamSize: "1–3", source: "unstop" }),
  mk({ id: "hackerearth-monsoon-ml-2026", name: "Monsoon ML Challenge", organizer: "HackerEarth", type: "coding-contest", mode: "online", fee: { amount: 0 }, registrationDeadline: "2026-12-28", startDate: "2026-12-05", endDate: "2026-12-28", prizes: "₹2,50,000", themes: ["Machine learning", "Forecasting"], teamSize: "1–2", eligibility: "Open to all", source: "hackerearth", lastUpdated: "2026-11-30" }),
  mk({ id: "hack2skill-bharat-design-sprint-2027", name: "Bharat Design Sprint", organizer: "Hack2skill", type: "design-sprint", mode: "online", fee: { amount: 99, perTeam: false }, registrationDeadline: "2027-01-12", startDate: "2027-01-20", endDate: "2027-01-22", prizes: "₹75,000", themes: ["UX", "Accessibility"], teamSize: "Individual", source: "hack2skill" }),
  // Tier 3: outside Tamil Nadu
  mk({ id: "iisc-hackbio-bengaluru-2026", name: "HackBio Bengaluru", organizer: "IISc Bangalore", type: "hackathon", mode: "offline", state: "Karnataka", city: "Bengaluru", venue: "IISc Campus", fee: { amount: 0 }, registrationDeadline: "2026-12-02", startDate: "2026-12-26", endDate: "2026-12-27", prizes: "₹1,20,000", themes: ["Bioinformatics", "Healthcare"] }),
  mk({ id: "iiit-hyderabad-felicity-hack-2027", name: "Felicity Hack", organizer: "IIIT Hyderabad", type: "hackathon", mode: "hybrid", state: "Telangana", city: "Hyderabad", fee: { amount: 400 }, registrationDeadline: "2026-12-18", startDate: "2027-01-24", endDate: "2027-01-25", prizes: "₹1,00,000 pool", themes: ["Open innovation"] }),
  mk({ id: "coep-mindspark-hackathon-2027", name: "Mindspark Hackathon", organizer: "COEP Technological University", type: "hackathon", mode: "offline", state: "Maharashtra", city: "Pune", fee: { amount: 250 }, registrationDeadline: "2027-01-08", startDate: "2027-01-30", endDate: "2027-01-31", themes: ["Mobility", "Sustainability"], firstSeen: "2026-11-30", lastUpdated: "2026-11-30" }),
  mk({ id: "iit-delhi-tryst-ideathon-2027", name: "Tryst Ideathon", organizer: "IIT Delhi", type: "ideathon", mode: "offline", state: "Delhi", city: "New Delhi", fee: { amount: null, perTeam: null, notes: "Fee not announced yet" }, registrationDeadline: "2027-02-01", startDate: "2027-02-27", endDate: "2027-02-28", prizes: "₹60,000", themes: ["Edtech"], eligibility: null }),
  // Archived
  mk({ id: "kct-hack-night-2026", name: "KCT Hack Night", organizer: "Kumaraguru College of Technology", type: "hackathon", mode: "offline", state: "Tamil Nadu", city: "Coimbatore", fee: { amount: 0 }, registrationDeadline: "2026-11-15", startDate: "2026-11-22", endDate: "2026-11-23", prizes: "₹50,000", themes: ["Open innovation"], status: "ended" }),
  mk({ id: "mlh-local-hack-day-2026", name: "Local Hack Day: Build", organizer: "MLH", type: "hackathon", mode: "online", fee: { amount: 0 }, registrationDeadline: "2026-11-28", startDate: "2026-11-29", endDate: "2026-11-30", prizes: "Swag and prizes", themes: ["Beginner friendly"], eligibility: "Open to all", source: "mlh", status: "closed" }),
];

process.stdout.write(JSON.stringify(list, null, 2) + "\n");
