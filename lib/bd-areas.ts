// Source: backend/src/modules/tenancy/bd-areas.json (8 divisions, 64 districts; official English spellings).
// Keys are the values the API stores and validates; names are display labels (English placeholders, bn labels later).
// Keep in sync by hand until the backend serves this list (no endpoint exists in M1).

export interface BdDistrict {
  key: string;
  name: string;
}

export interface BdDivision {
  key: string;
  name: string;
  districts: readonly BdDistrict[];
}

export const BD_DIVISIONS: readonly BdDivision[] = [
  {
    key: "barishal",
    name: "Barishal",
    districts: [
      { key: "barguna", name: "Barguna" },
      { key: "barishal", name: "Barishal" },
      { key: "bhola", name: "Bhola" },
      { key: "jhalokati", name: "Jhalokati" },
      { key: "patuakhali", name: "Patuakhali" },
      { key: "pirojpur", name: "Pirojpur" },
    ],
  },
  {
    key: "chattogram",
    name: "Chattogram",
    districts: [
      { key: "bandarban", name: "Bandarban" },
      { key: "brahmanbaria", name: "Brahmanbaria" },
      { key: "chandpur", name: "Chandpur" },
      { key: "chattogram", name: "Chattogram" },
      { key: "coxs_bazar", name: "Cox's Bazar" },
      { key: "cumilla", name: "Cumilla" },
      { key: "feni", name: "Feni" },
      { key: "khagrachhari", name: "Khagrachhari" },
      { key: "lakshmipur", name: "Lakshmipur" },
      { key: "noakhali", name: "Noakhali" },
      { key: "rangamati", name: "Rangamati" },
    ],
  },
  {
    key: "dhaka",
    name: "Dhaka",
    districts: [
      { key: "dhaka", name: "Dhaka" },
      { key: "faridpur", name: "Faridpur" },
      { key: "gazipur", name: "Gazipur" },
      { key: "gopalganj", name: "Gopalganj" },
      { key: "kishoreganj", name: "Kishoreganj" },
      { key: "madaripur", name: "Madaripur" },
      { key: "manikganj", name: "Manikganj" },
      { key: "munshiganj", name: "Munshiganj" },
      { key: "narayanganj", name: "Narayanganj" },
      { key: "narsingdi", name: "Narsingdi" },
      { key: "rajbari", name: "Rajbari" },
      { key: "shariatpur", name: "Shariatpur" },
      { key: "tangail", name: "Tangail" },
    ],
  },
  {
    key: "khulna",
    name: "Khulna",
    districts: [
      { key: "bagerhat", name: "Bagerhat" },
      { key: "chuadanga", name: "Chuadanga" },
      { key: "jashore", name: "Jashore" },
      { key: "jhenaidah", name: "Jhenaidah" },
      { key: "khulna", name: "Khulna" },
      { key: "kushtia", name: "Kushtia" },
      { key: "magura", name: "Magura" },
      { key: "meherpur", name: "Meherpur" },
      { key: "narail", name: "Narail" },
      { key: "satkhira", name: "Satkhira" },
    ],
  },
  {
    key: "mymensingh",
    name: "Mymensingh",
    districts: [
      { key: "jamalpur", name: "Jamalpur" },
      { key: "mymensingh", name: "Mymensingh" },
      { key: "netrokona", name: "Netrokona" },
      { key: "sherpur", name: "Sherpur" },
    ],
  },
  {
    key: "rajshahi",
    name: "Rajshahi",
    districts: [
      { key: "bogura", name: "Bogura" },
      { key: "chapai_nawabganj", name: "Chapai Nawabganj" },
      { key: "joypurhat", name: "Joypurhat" },
      { key: "naogaon", name: "Naogaon" },
      { key: "natore", name: "Natore" },
      { key: "pabna", name: "Pabna" },
      { key: "rajshahi", name: "Rajshahi" },
      { key: "sirajganj", name: "Sirajganj" },
    ],
  },
  {
    key: "rangpur",
    name: "Rangpur",
    districts: [
      { key: "dinajpur", name: "Dinajpur" },
      { key: "gaibandha", name: "Gaibandha" },
      { key: "kurigram", name: "Kurigram" },
      { key: "lalmonirhat", name: "Lalmonirhat" },
      { key: "nilphamari", name: "Nilphamari" },
      { key: "panchagarh", name: "Panchagarh" },
      { key: "rangpur", name: "Rangpur" },
      { key: "thakurgaon", name: "Thakurgaon" },
    ],
  },
  {
    key: "sylhet",
    name: "Sylhet",
    districts: [
      { key: "habiganj", name: "Habiganj" },
      { key: "moulvibazar", name: "Moulvibazar" },
      { key: "sunamganj", name: "Sunamganj" },
      { key: "sylhet", name: "Sylhet" },
    ],
  },
];

export function districtsOf(divisionKey: string): readonly BdDistrict[] {
  return BD_DIVISIONS.find((d) => d.key === divisionKey)?.districts ?? [];
}
