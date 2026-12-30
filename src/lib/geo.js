import geo from "@/data/bd-geo.json";

export const BD_DISTRICTS = geo.map((entry) => entry.district);

const districtMap = new Map(geo.map((entry) => [entry.district, entry.upazilas]));

export function getUpazilas(district) {
  return districtMap.get(district) || [];
}

export function isValidDistrict(district) {
  return districtMap.has(district);
}

export function isValidUpazila(district, upazila) {
  return Boolean(district && upazila && (districtMap.get(district) || []).includes(upazila));
}
