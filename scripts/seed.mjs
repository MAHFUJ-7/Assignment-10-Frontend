/**
 * Hemora demo seed
 * ------------------
 * Populates MongoDB with demo accounts, donation requests, Care Fund
 * contributions and contact messages so every dashboard has realistic data.
 *
 * Usage (from the client/ directory):
 *   npm run seed
 *   # or: node --env-file=.env.local scripts/seed.mjs
 *
 * The script is idempotent: every run first removes the previously seeded
 * accounts and records (tagged with `seed: "hemora"`) before inserting fresh
 * ones. Real user data is never touched.
 */
import { readFileSync } from "node:fs";
import { ObjectId } from "mongodb";
import { auth, authDb, authMongoClient } from "../src/lib/auth.js";
import { makeInitialsAvatar } from "../src/lib/utils.js";

const SEED_TAG = "hemora";
const PASSWORD = "HemoraDemo#2026";

const geo = JSON.parse(
  readFileSync(new URL("../src/data/bd-geo.json", import.meta.url), "utf8"),
);
const GEO = new Map(geo.map((entry) => [entry.district, new Set(entry.upazilas)]));

function assertGeo(district, upazila) {
  const set = GEO.get(district);
  if (!set) throw new Error(`[seed] Unknown district "${district}"`);
  if (upazila && !set.has(upazila)) {
    throw new Error(`[seed] Unknown upazila "${upazila}" in district "${district}"`);
  }
}

const DAY_MS = 24 * 60 * 60 * 1000;
const now = new Date();

function daysAgo(days, hour = 11, minute = 0) {
  const date = new Date(now.getTime() - days * DAY_MS);
  date.setHours(hour, minute, 0, 0);
  return date;
}

function hoursAgo(hours) {
  return new Date(now.getTime() - hours * 60 * 60 * 1000);
}

/** YYYY-MM-DD for `offset` days from today (local time). */
function dateFromNow(offset) {
  const date = new Date(now.getTime() + offset * DAY_MS);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/* --------------------------------- Accounts -------------------------------- */

const USERS = [
  // Demo accounts (credentials printed at the end + shown on the login page)
  {
    name: "Nusrat Jahan",
    email: "admin@hemora.test",
    role: "admin",
    status: "active",
    bloodGroup: "A+",
    district: "Dhaka",
    upazila: "Dhamrai",
    joinedDaysAgo: 180,
  },
  {
    name: "Tanvir Hasan",
    email: "volunteer@hemora.test",
    role: "volunteer",
    status: "active",
    bloodGroup: "B+",
    district: "Chattogram",
    upazila: "Hathazari",
    joinedDaysAgo: 150,
  },
  {
    name: "Ayesha Rahman",
    email: "donor@hemora.test",
    role: "donor",
    status: "active",
    bloodGroup: "O+",
    district: "Dhaka",
    upazila: "Savar",
    joinedDaysAgo: 90,
  },

  // Community donors
  { name: "Rafiul Islam", email: "rafiul@hemora.test", role: "donor", bloodGroup: "O-", district: "Dhaka", upazila: "Dohar", joinedDaysAgo: 88 },
  { name: "Sumaiya Akter", email: "sumaiya@hemora.test", role: "donor", bloodGroup: "A+", district: "Dhaka", upazila: "Keraniganj", joinedDaysAgo: 82 },
  { name: "Mahmudul Karim", email: "mahmudul@hemora.test", role: "donor", bloodGroup: "B+", district: "Gazipur", upazila: "Gazipur Sadar", joinedDaysAgo: 77 },
  { name: "Farhana Yeasmin", email: "farhana@hemora.test", role: "donor", bloodGroup: "AB+", district: "Narayanganj", upazila: "Sonargaon", joinedDaysAgo: 71 },
  { name: "Shahriar Kabir", email: "shahriar@hemora.test", role: "donor", bloodGroup: "A-", district: "Chattogram", upazila: "Patiya", joinedDaysAgo: 66 },
  { name: "Nabila Sultana", email: "nabila@hemora.test", role: "donor", bloodGroup: "O+", district: "Chattogram", upazila: "Sitakunda", joinedDaysAgo: 61 },
  { name: "Imran Hossain", email: "imran@hemora.test", role: "donor", bloodGroup: "B-", district: "Sylhet", upazila: "Sylhet Sadar", joinedDaysAgo: 58 },
  { name: "Sadia Afrin", email: "sadia.afrin@hemora.test", role: "donor", bloodGroup: "AB-", district: "Sylhet", upazila: "Jaintapur", joinedDaysAgo: 54 },
  { name: "Rakibul Alam", email: "rakibul@hemora.test", role: "donor", bloodGroup: "A+", district: "Khulna", upazila: "Dumuria", joinedDaysAgo: 49 },
  { name: "Tahmina Begum", email: "tahmina@hemora.test", role: "donor", bloodGroup: "O+", district: "Rajshahi", upazila: "Paba", joinedDaysAgo: 45 },
  { name: "Arif Mahmud", email: "arif@hemora.test", role: "donor", bloodGroup: "B+", district: "Rangpur", upazila: "Rangpur Sadar", joinedDaysAgo: 41 },
  { name: "Mitu Chowdhury", email: "mitu@hemora.test", role: "donor", bloodGroup: "O-", district: "Barishal", upazila: "Barishal Sadar (Kotwali)", joinedDaysAgo: 37 },
  { name: "Jannatul Ferdous", email: "jannatul@hemora.test", role: "donor", bloodGroup: "A+", district: "Mymensingh", upazila: "Mymensingh Sadar", joinedDaysAgo: 33 },
  { name: "Sajid Hasan", email: "sajid@hemora.test", role: "donor", bloodGroup: "B+", district: "Cumilla", upazila: "Adarsha Sadar", joinedDaysAgo: 29 },
  { name: "Mehedi Hasan", email: "mehedi@hemora.test", role: "donor", bloodGroup: "O+", district: "Bogura", upazila: "Bogura Sadar", joinedDaysAgo: 24 },
  { name: "Tahsin Ahmed", email: "tahsin@hemora.test", role: "donor", bloodGroup: "AB+", district: "Jashore", upazila: "Jashore Sadar", joinedDaysAgo: 20 },
  {
    name: "Kamal Uddin",
    email: "kamal@hemora.test",
    role: "donor",
    status: "blocked",
    bloodGroup: "B+",
    district: "Dhaka",
    upazila: "Nawabganj",
    joinedDaysAgo: 15,
  },
];

/* --------------------------------- Requests -------------------------------- */

const REQUEST_BLUEPRINTS = [
  // Pending
  {
    requester: "donor@hemora.test",
    recipientName: "Abdul Karim",
    recipientDistrict: "Dhaka",
    recipientUpazila: "Savar",
    hospitalName: "Savar Upazila Health Complex",
    fullAddress: "Emergency Ward, Bed 12, Savar Union, beside Savar Bus Stand, Dhaka",
    bloodGroup: "O+",
    donationDate: dateFromNow(2),
    donationTime: "10:30",
    requestMessage:
      "My father was admitted after a road accident and needs one bag of O+ blood for a scheduled transfusion. The hospital blood bank is arranging the rest — we just need one donor to confirm by tomorrow evening.",
    status: "pending",
    createdAt: daysAgo(1, 9, 20),
  },
  {
    requester: "donor@hemora.test",
    recipientName: "Rokeya Begum",
    recipientDistrict: "Dhaka",
    recipientUpazila: "Dhamrai",
    hospitalName: "Upazila Health Complex, Dhamrai",
    fullAddress: "Female Ward, Cabin 4, Kalampur Road, Dhamrai, Dhaka",
    bloodGroup: "B+",
    donationDate: dateFromNow(4),
    donationTime: "09:00",
    requestMessage:
      "My mother is undergoing surgery and the doctor has advised one bag of B+ blood to be kept ready. She is stable now, but we need a donor who can visit on the surgery morning.",
    status: "pending",
    createdAt: daysAgo(3, 14, 5),
  },
  {
    requester: "rafiul@hemora.test",
    recipientName: "Shahidul Islam",
    recipientDistrict: "Gazipur",
    recipientUpazila: "Gazipur Sadar",
    hospitalName: "Shaheed Tajuddin Ahmed Medical College Hospital",
    fullAddress: "Medicine Ward 3, Bed 21, Teli Para, Gazipur Sadar",
    bloodGroup: "A+",
    donationDate: dateFromNow(1),
    donationTime: "11:00",
    requestMessage:
      "A neighbour of ours is being treated for dengue-related complications and needs A+ blood urgently. The hospital has asked us to arrange a donor before tomorrow morning.",
    status: "pending",
    createdAt: hoursAgo(6),
  },
  {
    requester: "sumaiya@hemora.test",
    recipientName: "Marufa Akter",
    recipientDistrict: "Dhaka",
    recipientUpazila: "Keraniganj",
    hospitalName: "Keraniganj General Hospital",
    fullAddress: "Surgery Ward, Bed 8, Jinjira Bazar Road, Keraniganj, Dhaka",
    bloodGroup: "AB+",
    donationDate: dateFromNow(3),
    donationTime: "12:00",
    requestMessage:
      "My sister is scheduled for a C-section and the hospital has asked for an AB+ donor as backup. She is in good spirits and we would be grateful for any help.",
    status: "pending",
    createdAt: daysAgo(2, 10, 40),
  },
  {
    requester: "shahriar@hemora.test",
    recipientName: "Nurul Absar",
    recipientDistrict: "Chattogram",
    recipientUpazila: "Patiya",
    hospitalName: "Patiya Upazila Health Complex",
    fullAddress: "Male Ward, Bed 5, Chittagong Road, Patiya, Chattogram",
    bloodGroup: "O+",
    donationDate: dateFromNow(5),
    donationTime: "10:00",
    requestMessage:
      "My uncle is receiving treatment for a chronic condition and needs one bag of O+ blood this week. The hospital is about 20 minutes from Patiya bus stand.",
    status: "pending",
    createdAt: daysAgo(4, 16, 15),
  },
  {
    requester: "imran@hemora.test",
    recipientName: "Jashim Uddin",
    recipientDistrict: "Sylhet",
    recipientUpazila: "Sylhet Sadar",
    hospitalName: "Sylhet MAG Osmani Medical College Hospital",
    fullAddress: "B-Block, Bed 14, Medical Road, Sylhet Sadar",
    bloodGroup: "B-",
    donationDate: dateFromNow(6),
    donationTime: "08:30",
    requestMessage:
      "A family friend in Sylhet needs a rare B- donation before a planned procedure. Please reach out if you are nearby and available — even sharing this request helps.",
    status: "pending",
    createdAt: daysAgo(1, 19, 10),
  },
  {
    requester: "sajid@hemora.test",
    recipientName: "Nazma Begum",
    recipientDistrict: "Cumilla",
    recipientUpazila: "Adarsha Sadar",
    hospitalName: "Cumilla Medical College Hospital",
    fullAddress: "Gynae Ward, Cabin 7, Kandirpar, Cumilla Adarsha Sadar",
    bloodGroup: "A+",
    donationDate: dateFromNow(3),
    donationTime: "11:30",
    requestMessage:
      "My aunt is admitted for surgery and needs one bag of A+ blood. We will cover transport costs for any donor coming from nearby upazilas. Thank you for reading.",
    status: "pending",
    createdAt: hoursAgo(12),
  },
  {
    requester: "farhana@hemora.test",
    recipientName: "Abdur Razzak",
    recipientDistrict: "Narayanganj",
    recipientUpazila: "Sonargaon",
    hospitalName: "Sonargaon Upazila Health Complex",
    fullAddress: "Male Ward, Bed 2, Mograpara Road, Sonargaon, Narayanganj",
    bloodGroup: "AB+",
    donationDate: dateFromNow(4),
    donationTime: "15:00",
    requestMessage:
      "My father-in-law needs AB+ blood during a procedure this week. He is admitted at the upazila health complex and the doctors have requested one donor.",
    status: "pending",
    createdAt: daysAgo(2, 8, 55),
  },
  {
    requester: "arif@hemora.test",
    recipientName: "Shirin Akter",
    recipientDistrict: "Rangpur",
    recipientUpazila: "Badarganj",
    hospitalName: "Badarganj Upazila Health Complex",
    fullAddress: "Emergency Cabin, Station Road, Badarganj, Rangpur",
    bloodGroup: "B+",
    donationDate: dateFromNow(8),
    donationTime: "10:00",
    requestMessage:
      "My cousin is recovering from surgery and may need one unit of B+ blood later this week. We would like to keep a donor ready in case the doctor advises a transfusion.",
    status: "pending",
    createdAt: daysAgo(5, 13, 25),
  },
  {
    requester: "donor@hemora.test",
    recipientName: "Rashida Begum",
    recipientDistrict: "Dhaka",
    recipientUpazila: "Savar",
    hospitalName: "Enam Medical College & Hospital",
    fullAddress: "Cabin 208, 9/3 Parboti Nagar, Savar, Dhaka",
    bloodGroup: "A+",
    donationDate: dateFromNow(9),
    donationTime: "09:30",
    requestMessage:
      "My grandmother is admitted with a low haemoglobin count and the doctor has advised a transfusion within the next ten days. Looking for a kind A+ donor in Savar.",
    status: "pending",
    createdAt: daysAgo(7, 11, 45),
  },
  {
    requester: "donor@hemora.test",
    recipientName: "Shafiqul Islam",
    recipientDistrict: "Dhaka",
    recipientUpazila: "Keraniganj",
    hospitalName: "Keraniganj General Hospital",
    fullAddress: "Male Ward, Bed 11, Jinjira Bazar Road, Keraniganj, Dhaka",
    bloodGroup: "AB+",
    donationDate: dateFromNow(5),
    donationTime: "13:00",
    requestMessage:
      "A colleague was admitted last night and needs AB+ blood for a transfusion tomorrow. His family is new in town and would really appreciate a donor from nearby.",
    status: "pending",
    createdAt: hoursAgo(9),
  },

  // In progress
  {
    requester: "donor@hemora.test",
    recipientName: "Taslima Akter",
    recipientDistrict: "Dhaka",
    recipientUpazila: "Savar",
    hospitalName: "Enam Medical College & Hospital",
    fullAddress: "Gynae Ward, Cabin 302, Parboti Nagar, Savar, Dhaka",
    bloodGroup: "A+",
    donationDate: dateFromNow(1),
    donationTime: "09:00",
    requestMessage:
      "My sister is scheduled for surgery tomorrow morning and we need one bag of A+ blood. The hospital has confirmed the donor screening at 8am.",
    status: "inprogress",
    donor: "sumaiya@hemora.test",
    createdAt: daysAgo(5, 10, 10),
    updatedAt: daysAgo(2, 17, 30),
  },
  {
    requester: "arif@hemora.test",
    recipientName: "Monowara Begum",
    recipientDistrict: "Rangpur",
    recipientUpazila: "Rangpur Sadar",
    hospitalName: "Rangpur Medical College Hospital",
    fullAddress: "Medicine Ward 2, Bed 16, Jahaj Company Road, Rangpur Sadar",
    bloodGroup: "B+",
    donationDate: dateFromNow(2),
    donationTime: "10:30",
    requestMessage:
      "My mother needs one bag of B+ blood during treatment at Rangpur Medical College Hospital. A donor has kindly confirmed and we are coordinating the visit.",
    status: "inprogress",
    donor: "mahmudul@hemora.test",
    createdAt: daysAgo(4, 9, 35),
    updatedAt: daysAgo(1, 18, 5),
  },
  {
    requester: "tahmina@hemora.test",
    recipientName: "Rezaul Karim",
    recipientDistrict: "Rajshahi",
    recipientUpazila: "Paba",
    hospitalName: "Rajshahi Medical College Hospital",
    fullAddress: "Surgery Ward, Bed 9, Bhabanipur, Paba, Rajshahi",
    bloodGroup: "O+",
    donationDate: dateFromNow(2),
    donationTime: "11:00",
    requestMessage:
      "My brother is waiting for a scheduled procedure at RMCH and needs one bag of O+ blood. Thank you to everyone who responded so quickly.",
    status: "inprogress",
    donor: "mehedi@hemora.test",
    createdAt: daysAgo(3, 15, 50),
    updatedAt: daysAgo(1, 8, 15),
  },

  // Done
  {
    requester: "donor@hemora.test",
    recipientName: "Hasina Akter",
    recipientDistrict: "Dhaka",
    recipientUpazila: "Dohar",
    hospitalName: "Dohar Upazila Health Complex",
    fullAddress: "Female Ward, Bed 3, Dohar Bazar Road, Dohar, Dhaka",
    bloodGroup: "O-",
    donationDate: dateFromNow(-6),
    donationTime: "10:00",
    requestMessage:
      "My neighbour needed O- blood for surgery at Dohar Upazila Health Complex. A donor came forward from the same upazila and the donation went smoothly.",
    status: "done",
    donor: "rafiul@hemora.test",
    createdAt: daysAgo(20, 12, 20),
    updatedAt: daysAgo(6, 14, 40),
  },
  {
    requester: "jannatul@hemora.test",
    recipientName: "Sohel Rana",
    recipientDistrict: "Mymensingh",
    recipientUpazila: "Mymensingh Sadar",
    hospitalName: "Mymensingh Medical College Hospital",
    fullAddress: "Surgery Ward 1, Bed 27, Charpara, Mymensingh Sadar",
    bloodGroup: "A+",
    donationDate: dateFromNow(-12),
    donationTime: "09:30",
    requestMessage:
      "My brother-in-law needed A+ blood before an operation. We found a donor through a friend and the transfusion was completed successfully. Sharing this to thank everyone who offered.",
    status: "done",
    donor: "rakibul@hemora.test",
    createdAt: daysAgo(27, 10, 5),
    updatedAt: daysAgo(12, 16, 10),
  },
  {
    requester: "sadia.afrin@hemora.test",
    recipientName: "Farid Ahmed",
    recipientDistrict: "Sylhet",
    recipientUpazila: "Jaintapur",
    hospitalName: "Sylhet MAG Osmani Medical College Hospital",
    fullAddress: "Male Ward 4, Bed 12, Medical Road, Sylhet Sadar",
    bloodGroup: "AB-",
    donationDate: dateFromNow(-18),
    donationTime: "11:30",
    requestMessage:
      "A relative from Jaintapur needed rare AB- blood. A donor travelled from Barishal to help — we are endlessly grateful. The procedure went well.",
    status: "done",
    donor: "mitu@hemora.test",
    createdAt: daysAgo(34, 17, 40),
    updatedAt: daysAgo(18, 19, 0),
  },
  {
    requester: "tahsin@hemora.test",
    recipientName: "Kamrun Nahar",
    recipientDistrict: "Jashore",
    recipientUpazila: "Jashore Sadar",
    hospitalName: "Jashore 250 Bed General Hospital",
    fullAddress: "Female Ward, Bed 6, Rail Road, Jashore Sadar",
    bloodGroup: "AB+",
    donationDate: dateFromNow(-45),
    donationTime: "10:00",
    requestMessage:
      "My aunt needed AB+ blood during a long hospital stay. A family friend donated and she is now recovering at home. Thank you Hemora for connecting us.",
    status: "done",
    donor: "farhana@hemora.test",
    createdAt: daysAgo(60, 9, 15),
    updatedAt: daysAgo(45, 15, 30),
  },
  {
    requester: "donor@hemora.test",
    recipientName: "Jalal Uddin",
    recipientDistrict: "Dhaka",
    recipientUpazila: "Nawabganj",
    hospitalName: "Nawabganj Upazila Health Complex",
    fullAddress: "Male Ward, Bed 4, Nawabganj Sadar, Dhaka",
    bloodGroup: "B+",
    donationDate: dateFromNow(-25),
    donationTime: "12:30",
    requestMessage:
      "My uncle needed B+ blood during a short hospital stay in Nawabganj. A donor responded within an hour and the transfusion was completed the same day.",
    status: "done",
    donor: "mahmudul@hemora.test",
    createdAt: daysAgo(40, 8, 30),
    updatedAt: daysAgo(25, 17, 20),
  },

  // Canceled
  {
    requester: "donor@hemora.test",
    recipientName: "Salma Khatun",
    recipientDistrict: "Dhaka",
    recipientUpazila: "Keraniganj",
    hospitalName: "Keraniganj General Hospital",
    fullAddress: "Female Ward, Bed 9, Jinjira Bazar Road, Keraniganj, Dhaka",
    bloodGroup: "A-",
    donationDate: dateFromNow(7),
    donationTime: "10:00",
    requestMessage:
      "We initially posted this request for an A- transfusion, but the doctor revised the treatment plan and blood is no longer needed. Thanks to everyone who offered.",
    status: "canceled",
    createdAt: daysAgo(8, 13, 10),
    updatedAt: daysAgo(5, 9, 45),
  },
  {
    requester: "nabila@hemora.test",
    recipientName: "Golam Mostafa",
    recipientDistrict: "Chattogram",
    recipientUpazila: "Sitakunda",
    hospitalName: "Sitakunda Upazila Health Complex",
    fullAddress: "Male Ward, Bed 1, Bazar Road, Sitakunda, Chattogram",
    bloodGroup: "O+",
    donationDate: dateFromNow(3),
    donationTime: "09:00",
    requestMessage:
      "My father was shifted to Chattogram Medical College for specialist care, so this request is no longer active. We have posted a new request with the updated hospital.",
    status: "canceled",
    createdAt: daysAgo(10, 11, 30),
    updatedAt: daysAgo(4, 16, 0),
  },
  {
    requester: "donor@hemora.test",
    recipientName: "Momena Begum",
    recipientDistrict: "Dhaka",
    recipientUpazila: "Dohar",
    hospitalName: "Dohar Upazila Health Complex",
    fullAddress: "Female Ward, Bed 5, Dohar Bazar Road, Dohar, Dhaka",
    bloodGroup: "O+",
    donationDate: dateFromNow(6),
    donationTime: "11:30",
    requestMessage:
      "This request for my aunt was canceled after her haemoglobin improved and the doctor no longer advised a transfusion. Thank you to the donors who checked in.",
    status: "canceled",
    createdAt: daysAgo(14, 10, 50),
    updatedAt: daysAgo(9, 12, 15),
  },
];

/* ----------------------------------- Funds ---------------------------------- */

const FUNDS = [
  { email: "admin@hemora.test", amount: 5000, provider: "stripe", paidDaysAgo: 40 },
  { email: "volunteer@hemora.test", amount: 2000, provider: "sandbox", paidDaysAgo: 32 },
  { email: "rafiul@hemora.test", amount: 1500, provider: "sandbox", paidDaysAgo: 25 },
  { email: "sumaiya@hemora.test", amount: 1000, provider: "stripe", paidDaysAgo: 20 },
  { email: "donor@hemora.test", amount: 3000, provider: "stripe", paidDaysAgo: 14 },
  { email: "mahmudul@hemora.test", amount: 2500, provider: "sandbox", paidDaysAgo: 10 },
  { email: "farhana@hemora.test", amount: 500, provider: "sandbox", paidDaysAgo: 8 },
  { email: "shahriar@hemora.test", amount: 1200, provider: "sandbox", paidDaysAgo: 5 },
  { email: "nabila@hemora.test", amount: 800, provider: "sandbox", paidDaysAgo: 4 },
  { email: "imran@hemora.test", amount: 4000, provider: "stripe", paidDaysAgo: 2 },
  { email: "jannatul@hemora.test", amount: 1000, provider: "sandbox", paidDaysAgo: 1 },
  { email: "tahmina@hemora.test", amount: 5000, provider: "stripe", paidHoursAgo: 8 },
];

/* --------------------------------- Contact ---------------------------------- */

const MESSAGES = [
  {
    name: "Sadia Rahman",
    email: "sadia.rahman@example.com",
    phone: "+8801711000001",
    subject: "Volunteer for Chattogram camps",
    message:
      "Hello Hemora team, I am a final-year medical student in Chattogram and would love to help organise a free blood grouping camp at our university. Could you share how the Care Fund supports district camps?",
    daysAgo: 22,
  },
  {
    name: "Hasibul Islam",
    email: "hasibul@example.com",
    phone: "+8801811000002",
    subject: "Corporate blood drive partnership",
    message:
      "Our company has 300 employees and we would like to host a blood donation drive next month. Can Hemora help us coordinate donors and volunteers for a day-long event?",
    daysAgo: 12,
  },
  {
    name: "Dr. Farzana Karim",
    email: "farzana.karim@example.com",
    phone: "",
    subject: "Requesting donor list for emergency",
    message:
      "We have a patient at a hospital in Sylhet who needs a rare blood group urgently. Is there a way to prioritise an urgent request on the platform after we post it?",
    daysAgo: 6,
  },
  {
    name: "Rumana Akter",
    email: "rumana@example.com",
    phone: "+8801911000004",
    subject: "Feedback on the donor search",
    message:
      "The donor search worked wonderfully for my father's transfusion last week. One suggestion: it would be helpful to see which donors are within a certain distance. Thank you for building this.",
    daysAgo: 3,
  },
  {
    name: "Junaid Bin Karim",
    email: "junaid@example.com",
    phone: "+8801611000005",
    subject: "How can I contribute to the Care Fund?",
    message:
      "I would like to make a monthly contribution to the Care Fund but the page only offers one-time amounts. Do you plan to add recurring contributions in the future?",
    daysAgo: 1,
  },
];

/* ---------------------------------- Runner ---------------------------------- */

async function cleanup() {
  const db = authDb;
  const emails = USERS.map((user) => user.email.toLowerCase());
  const existing = await db
    .collection("users")
    .find({ email: { $in: emails } })
    .project({ _id: 1 })
    .toArray();
  const objectIds = existing.map((doc) => doc._id);
  const ids = [...objectIds, ...objectIds.map((id) => String(id))];

  if (ids.length) {
    await db.collection("sessions").deleteMany({ userId: { $in: ids } });
    await db.collection("accounts").deleteMany({ userId: { $in: ids } });
    await db.collection("users").deleteMany({ _id: { $in: objectIds } });
  }

  // Remove seeded records plus anything created by the demo accounts during a
  // previous demo session, so re-running the seed always restores a clean slate.
  await db.collection("donation_requests").deleteMany({
    $or: [{ seed: SEED_TAG }, { requesterEmail: { $in: emails } }],
  });
  await db.collection("funds").deleteMany({
    $or: [{ seed: SEED_TAG }, { userEmail: { $in: emails } }],
  });
  await db.collection("contact_messages").deleteMany({ seed: SEED_TAG });

  return existing.length;
}

async function createUsers() {
  const users = db_collection("users");
  const byEmail = new Map();

  for (const spec of USERS) {
    assertGeo(spec.district, spec.upazila);
    const email = spec.email.toLowerCase();
    const result = await auth.api.signUpEmail({
      body: {
        email,
        password: PASSWORD,
        name: spec.name,
        image: makeInitialsAvatar(spec.name),
        bloodGroup: spec.bloodGroup,
        district: spec.district,
        upazila: spec.upazila,
      },
    });

    const rawId = result?.user?.id || result?.user?._id;
    if (!rawId) throw new Error(`[seed] Could not create account for ${email}`);
    const _id = new ObjectId(String(rawId));
    const joined = daysAgo(spec.joinedDaysAgo, 10, 0);

    await users.updateOne(
      { _id },
      {
        $set: {
          role: spec.role,
          status: spec.status || "active",
          bloodGroup: spec.bloodGroup,
          district: spec.district,
          upazila: spec.upazila,
          image: makeInitialsAvatar(spec.name),
          seed: SEED_TAG,
          createdAt: joined,
          updatedAt: joined,
        },
      },
    );

    byEmail.set(email, {
      id: _id,
      name: spec.name,
      email,
      role: spec.role,
      bloodGroup: spec.bloodGroup,
      district: spec.district,
      upazila: spec.upazila,
    });
  }

  return byEmail;
}

function db_collection(name) {
  return authDb.collection(name);
}

async function createRequests(users) {
  const docs = REQUEST_BLUEPRINTS.map((item) => {
    const requester = users.get(item.requester);
    if (!requester) throw new Error(`[seed] Unknown requester ${item.requester}`);
    assertGeo(item.recipientDistrict, item.recipientUpazila);

    let donorName = "";
    let donorEmail = "";
    if (item.donor) {
      const donor = users.get(item.donor);
      if (!donor) throw new Error(`[seed] Unknown donor ${item.donor}`);
      donorName = donor.name;
      donorEmail = donor.email;
    }

    return {
      requesterName: requester.name,
      requesterEmail: requester.email,
      recipientName: item.recipientName,
      recipientDistrict: item.recipientDistrict,
      recipientUpazila: item.recipientUpazila,
      hospitalName: item.hospitalName,
      fullAddress: item.fullAddress,
      bloodGroup: item.bloodGroup,
      donationDate: item.donationDate,
      donationTime: item.donationTime,
      requestMessage: item.requestMessage,
      status: item.status,
      donorName,
      donorEmail,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt || item.createdAt,
      seed: SEED_TAG,
    };
  });

  await authDb.collection("donation_requests").insertMany(docs);
  return docs.length;
}

async function createFunds(users) {
  const docs = FUNDS.map((item) => {
    const user = users.get(item.email);
    if (!user) throw new Error(`[seed] Unknown funder ${item.email}`);
    const createdAt = item.paidHoursAgo
      ? hoursAgo(item.paidHoursAgo)
      : daysAgo(item.paidDaysAgo, 18, 30);

    return {
      userEmail: user.email,
      userName: user.name,
      amount: item.amount,
      currency: "BDT",
      provider: item.provider,
      paymentStatus: "paid",
      paidAt: createdAt,
      createdAt,
      updatedAt: createdAt,
      seed: SEED_TAG,
    };
  });

  await authDb.collection("funds").insertMany(docs);
  return docs.length;
}

async function createMessages() {
  const docs = MESSAGES.map((item) => ({
    name: item.name,
    email: item.email,
    subject: item.subject,
    phone: item.phone || "",
    message: item.message,
    createdAt: daysAgo(item.daysAgo, 12, 0),
    seed: SEED_TAG,
  }));

  await authDb.collection("contact_messages").insertMany(docs);
  return docs.length;
}

async function main() {
  console.log("→ Connecting to MongoDB and clearing previous Hemora demo data…");
  await authMongoClient.connect();

  const removed = await cleanup();
  if (removed) console.log(`  removed ${removed} previously seeded account(s)`);

  console.log(`→ Creating ${USERS.length} accounts (password for all: ${PASSWORD})…`);
  const users = await createUsers();

  console.log(`→ Seeding donation requests…`);
  const requestCount = await createRequests(users);

  console.log(`→ Seeding Care Fund contributions…`);
  const fundCount = await createFunds(users);

  console.log(`→ Seeding contact messages…`);
  const messageCount = await createMessages();

  const totalRaised = FUNDS.reduce((sum, item) => sum + item.amount, 0);

  console.log("\n✔ Hemora demo data seeded successfully\n");
  console.log("  Accounts");
  console.log("  ────────────────────────────────────────────────────────────");
  console.log(`  Admin      admin@hemora.test       ${PASSWORD}  (Nusrat Jahan)`);
  console.log(`  Volunteer  volunteer@hemora.test   ${PASSWORD}  (Tanvir Hasan)`);
  console.log(`  Donor      donor@hemora.test       ${PASSWORD}  (Ayesha Rahman)`);
  console.log(`  Donors     rafiul@, sumaiya@, mahmudul@, farhana@, shahriar@,`);
  console.log("             nabila@, imran@, sadia.afrin@, rakibul@, tahmina@,");
  console.log("             arif@, mitu@, jannatul@, sajid@, mehedi@, tahsin@hemora.test");
  console.log("             kamal@hemora.test is seeded as BLOCKED for admin demos");
  console.log("  ────────────────────────────────────────────────────────────");
  console.log(`  Donation requests : ${requestCount}`);
  console.log(`  Paid funds        : ${fundCount} (total ৳${totalRaised.toLocaleString("en-US")})`);
  console.log(`  Contact messages  : ${messageCount}`);
  console.log("");
}

main()
  .catch((error) => {
    console.error("\n✖ Seed failed:", error?.message || error);
    if (error?.stack && process.env.DEBUG_SEED) console.error(error.stack);
    process.exitCode = 1;
  })
  .finally(async () => {
    try {
      await authMongoClient.close();
    } catch {
      // ignore close errors
    }
  });
