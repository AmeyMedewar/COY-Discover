export type Profile = {
  id: string;
  name: string;
  age: number;
  photo: string;
  bio: string;
  city: string;
  interests: string[];
};

const names = ["Aisha","Maya","Zara","Nora","Sienna","Amara","Leila","Ivy","Aria","Priya","Chloe","Eva","Naomi","Sofia","Ruby","Tara","Mila","Jade","Lena","Freya","Mina","Kira","Alina","Sara","Bella","Nyla","Diana","Anya","Elena","Liv","Avery","Cora","Isla","Ella","Nina","Rhea","Grace","Violet","Megan","Rosa"];
const cities = ["New York","Brooklyn","Austin","Chicago","Seattle","Boston","Los Angeles","Miami","San Francisco","Portland"];
const interests = ["Coffee","Travel","Music","Art","Fitness","Books","Food","Hiking","Design","Dancing","Films","Yoga","Photography","Thrift finds","Live shows"];

export const profiles: Profile[] = names.map((name, i) => ({
  id: `profile-${i + 1}`,
  name,
  age: 23 + (i % 8),
  photo: `https://images.unsplash.com/photo-${[
    "1534528741775-53994a69daeb","1494790108377-be9c29b29330","1517841905240-472988babdf9","1524504388940-b1c1722653e1","1529626455594-4ff0802cfb7e",
    "1544005313-94ddf0286df2","1488426862026-3ee34a7d66df","1524250502761-1ac6f2e30d43","1531123897727-8f129e1688ce","1548142813-c348350df52b"
  ][i % 10]}?auto=format&fit=crop&w=900&q=85`,
  bio: [
    "Always down for a spontaneous weekend plan.",
    "Looking for good conversation and better playlists.",
    "Museum wanderer, amateur baker, professional optimist.",
    "Currently accepting recommendations for my next read.",
    "Chasing sunsets and the perfect espresso.",
    "Here for laughs, late dinners, and new adventures."
  ][i % 6],
  city: cities[i % cities.length],
  interests: [interests[i % interests.length], interests[(i + 3) % interests.length], interests[(i + 7) % interests.length]],
}));

export const seededLikes = new Set(["profile-1", "profile-3", "profile-5", "profile-8", "profile-12", "profile-16", "profile-20", "profile-24"]);
