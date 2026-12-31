import districtsData from "@/data/districts.json";
import upazilasData from "@/data/upazilas.json";
import { DistrictItem, UpazilaItem } from "@/types";

export const DISTRICTS: DistrictItem[] = districtsData as DistrictItem[];
export const UPAZILAS: UpazilaItem[] = upazilasData as UpazilaItem[];

export function getUpazilasByDistrictName(districtName: string): UpazilaItem[] {
  if (!districtName) return [];
  const district = DISTRICTS.find(
    (d) => d.name.toLowerCase() === districtName.toLowerCase()
  );
  if (!district) return [];
  return UPAZILAS.filter((u) => u.district_id === district.id);
}
