/** 100 agri / mandi locations covering every Indian state and UT */
export const INDIA_LOCATIONS: string[] = [
  'Ludhiana, Punjab',
  'Amritsar, Punjab',
  'Bathinda, Punjab',
  'Jalandhar, Punjab',
  'Patiala, Punjab',
  'Karnal, Haryana',
  'Hisar, Haryana',
  'Sirsa, Haryana',
  'Ambala, Haryana',
  'Chandigarh, Chandigarh',
  'Shimla, Himachal Pradesh',
  'Kangra, Himachal Pradesh',
  'Dehradun, Uttarakhand',
  'Haridwar, Uttarakhand',
  'Jammu, Jammu and Kashmir',
  'Srinagar, Jammu and Kashmir',
  'Leh, Ladakh',
  'New Delhi, Delhi',
  'Lucknow, Uttar Pradesh',
  'Kanpur, Uttar Pradesh',
  'Varanasi, Uttar Pradesh',
  'Agra, Uttar Pradesh',
  'Meerut, Uttar Pradesh',
  'Prayagraj, Uttar Pradesh',
  'Gorakhpur, Uttar Pradesh',
  'Bareilly, Uttar Pradesh',
  'Jaipur, Rajasthan',
  'Jodhpur, Rajasthan',
  'Kota, Rajasthan',
  'Udaipur, Rajasthan',
  'Sri Ganganagar, Rajasthan',
  'Bikaner, Rajasthan',
  'Patna, Bihar',
  'Muzaffarpur, Bihar',
  'Bhagalpur, Bihar',
  'Purnia, Bihar',
  'Ranchi, Jharkhand',
  'Dhanbad, Jharkhand',
  'Kolkata, West Bengal',
  'Bardhaman, West Bengal',
  'Malda, West Bengal',
  'Siliguri, West Bengal',
  'Bhubaneswar, Odisha',
  'Cuttack, Odisha',
  'Sambalpur, Odisha',
  'Gangtok, Sikkim',
  'Guwahati, Assam',
  'Jorhat, Assam',
  'Tezpur, Assam',
  'Shillong, Meghalaya',
  'Imphal, Manipur',
  'Kohima, Nagaland',
  'Agartala, Tripura',
  'Aizawl, Mizoram',
  'Itanagar, Arunachal Pradesh',
  'Ahmedabad, Gujarat',
  'Surat, Gujarat',
  'Rajkot, Gujarat',
  'Vadodara, Gujarat',
  'Anand, Gujarat',
  'Mumbai, Maharashtra',
  'Pune, Maharashtra',
  'Nashik, Maharashtra',
  'Nagpur, Maharashtra',
  'Chhatrapati Sambhajinagar, Maharashtra',
  'Kolhapur, Maharashtra',
  'Solapur, Maharashtra',
  'Panaji, Goa',
  'Silvassa, Dadra and Nagar Haveli',
  'Bhopal, Madhya Pradesh',
  'Indore, Madhya Pradesh',
  'Jabalpur, Madhya Pradesh',
  'Gwalior, Madhya Pradesh',
  'Raipur, Chhattisgarh',
  'Bilaspur, Chhattisgarh',
  'Vijayawada, Andhra Pradesh',
  'Guntur, Andhra Pradesh',
  'Visakhapatnam, Andhra Pradesh',
  'Anantapur, Andhra Pradesh',
  'Hyderabad, Telangana',
  'Warangal, Telangana',
  'Karimnagar, Telangana',
  'Bengaluru, Karnataka',
  'Mysuru, Karnataka',
  'Hubballi, Karnataka',
  'Belagavi, Karnataka',
  'Mandya, Karnataka',
  'Raichur, Karnataka',
  'Chennai, Tamil Nadu',
  'Coimbatore, Tamil Nadu',
  'Madurai, Tamil Nadu',
  'Thanjavur, Tamil Nadu',
  'Salem, Tamil Nadu',
  'Tiruchirappalli, Tamil Nadu',
  'Thiruvananthapuram, Kerala',
  'Kochi, Kerala',
  'Palakkad, Kerala',
  'Puducherry, Puducherry',
  'Port Blair, Andaman and Nicobar Islands',
  'Kavaratti, Lakshadweep',
];

export const matchIndiaLocation = (preferred?: string | null): string => {
  const raw = `${preferred || ''}`.trim();
  if (!raw || /^punjab,?\s*india$/i.test(raw)) return '';
  const exact = INDIA_LOCATIONS.find((item) => item === raw);
  if (exact) return exact;
  const lower = raw.toLowerCase();
  const byCity = INDIA_LOCATIONS.find((item) => {
    const city = item.split(',')[0].toLowerCase();
    return lower.includes(city) || item.toLowerCase() === lower;
  });
  return byCity || '';
};

export const readSavedIndiaLocation = (): string => {
  try {
    const profile = JSON.parse(localStorage.getItem('agrolens_farmer_profile') || '{}');
    const fromProfile = matchIndiaLocation(profile.location);
    if (fromProfile) return fromProfile;
  } catch { /* ignore */ }
  try {
    const gps = JSON.parse(localStorage.getItem('agrolens_gps_fix') || 'null');
    const fromGps = matchIndiaLocation(gps?.city ? `${gps.city}, ${gps.region || ''}`.replace(/, $/, '') : gps?.label);
    if (fromGps) return fromGps;
    if (gps?.label) return String(gps.label);
  } catch { /* ignore */ }
  return '';
};
