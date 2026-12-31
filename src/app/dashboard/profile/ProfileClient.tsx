"use client";

import { useState, useEffect, useMemo } from "react";
import { apiFetch, uploadToImgBB } from "@/lib/api";
import { DISTRICTS, getUpazilasByDistrictName } from "@/lib/geocode";
import { BLOOD_GROUPS, AppUser } from "@/types";
import { getStatusBadgeStyle } from "@/lib/utils";
import { toast } from "sonner";
import { Pencil, Save, X, Loader2, Upload, ShieldCheck } from "lucide-react";

export default function ProfileClient() {
  const [profile, setProfile] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [image, setImage] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState("");

  const upazilas = useMemo(
    () => getUpazilasByDistrictName(district),
    [district]
  );

  useEffect(() => {
    apiFetch("/api/users/me")
      .then((r) => r.json())
      .then((data) => {
        if (data?.user) {
          setProfile(data.user);
          setName(data.user.name || "");
          setBloodGroup(data.user.bloodGroup || "O+");
          setDistrict(data.user.district || "");
          setUpazila(data.user.upazila || "");
          setImage(data.user.image || "");
          setAvatarPreview(data.user.image || "");
        }
      })
      .catch(() => toast.error("Failed to load profile"))
      .finally(() => setLoading(false));
  }, []);

  const handleCancelEdit = () => {
    if (!profile) return;
    setName(profile.name || "");
    setBloodGroup(profile.bloodGroup || "O+");
    setDistrict(profile.district || "");
    setUpazila(profile.upazila || "");
    setImage(profile.image || "");
    setAvatarPreview(profile.image || "");
    setAvatarFile(null);
    setIsEditing(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      let nextImage = image;
      if (avatarFile) {
        try {
          toast.loading("Uploading avatar to ImgBB...", { id: "prof-img" });
          nextImage = await uploadToImgBB(avatarFile);
          toast.dismiss("prof-img");
        } catch (err: any) {
          toast.dismiss("prof-img");
          toast.warning(err?.message || "Avatar upload skipped");
        }
      }

      const res = await apiFetch("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          name,
          image: nextImage,
          bloodGroup,
          district,
          upazila,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Update failed");

      setProfile(data.user);
      setImage(data.user.image || "");
      setAvatarPreview(data.user.image || "");
      setAvatarFile(null);
      setIsEditing(false);
      toast.success("Profile updated successfully!");
    } catch (err: any) {
      toast.error(err?.message || "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-red-600" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="card-surface p-8 text-center text-slate-600">
        Unable to load your profile. Please refresh the page.
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            My Profile
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage your donor details, blood group, and Bangladesh location.
          </p>
        </div>

        {!isEditing ? (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="btn-primary"
          >
            <Pencil className="h-4 w-4" />
            Edit Profile
          </button>
        ) : (
          <button
            type="button"
            onClick={handleCancelEdit}
            className="btn-secondary"
          >
            <X className="h-4 w-4" />
            Cancel
          </button>
        )}
      </div>

      <form onSubmit={handleSave} className="card-surface p-6 sm:p-8 space-y-6">
        {/* Avatar + Role Strip */}
        <div className="flex flex-wrap items-center gap-5 border-b border-slate-100 pb-6">
          <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-4 border-red-50 bg-red-100 flex items-center justify-center text-2xl font-extrabold text-red-700">
            {avatarPreview ? (
              <img
                src={avatarPreview}
                alt={profile.name}
                className="h-full w-full object-cover"
              />
            ) : (
              profile.name?.[0]?.toUpperCase()
            )}
          </div>

          <div className="space-y-1.5 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-extrabold text-slate-900">
                {profile.name}
              </h2>
              <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                {profile.role}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${getStatusBadgeStyle(
                  profile.status
                )}`}
              >
                {profile.status}
              </span>
            </div>

            {isEditing ? (
              <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer">
                <Upload className="h-3.5 w-3.5 text-red-600" />
                Change Avatar (ImgBB)
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            ) : (
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Verified LifePulse Account
              </p>
            )}
          </div>
        </div>

        {/* Form Fields */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              disabled={!isEditing}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Email Address (Not Editable)
            </label>
            <input
              type="email"
              disabled
              readOnly
              value={profile.email}
              className="input-field bg-slate-100 text-slate-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Blood Group
            </label>
            <select
              disabled={!isEditing}
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="input-field"
            >
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              District
            </label>
            <select
              disabled={!isEditing}
              value={district}
              onChange={(e) => {
                setDistrict(e.target.value);
                setUpazila("");
              }}
              className="input-field"
            >
              <option value="">Select District</option>
              {DISTRICTS.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Upazila
            </label>
            <select
              disabled={!isEditing || !district}
              value={upazila}
              onChange={(e) => setUpazila(e.target.value)}
              className="input-field"
            >
              <option value="">Select Upazila</option>
              {upazilas.map((u) => (
                <option key={u.id} value={u.name}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isEditing && (
          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="btn-primary px-7 py-2.5"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
