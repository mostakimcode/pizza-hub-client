"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { authClient } from "../lib/auth-client";
import { apiRequest, uploadProfileImage } from "../lib/api";
import Spinner from "../components/Spinner";

export default function ProfilePage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace("/login");
      setChecking(false);
      return;
    }

    let mounted = true;
    apiRequest("/profile")
      .then((result) => {
        if (!mounted) return;
        setName(result.user?.name || user.name || "");
        setImage(result.user?.image || user.image || "");
        setBusinessName(result.user?.businessName || user.businessName || "");
      })
      .catch(async (error) => {
        if (!mounted) return;
        if (error.status === 401 || error.status === 403) {
          await authClient.signOut();
          router.replace("/login?blocked=1");
          return;
        }
        toast.error(error.message);
        setName(user.name || "");
        setImage(user.image || "");
        setBusinessName(user.businessName || "");
      })
      .finally(() => {
        if (mounted) setChecking(false);
      });

    return () => {
      mounted = false;
    };
  }, [user, isPending, router]);

  // Show a temporary local preview before the file is uploaded to ImgBB.
  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl("");
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  const handleImageChange = (event) => {
    const file = event.target.files?.[0] || null;
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be 5 MB or less.");
      return;
    }

    setSelectedFile(file);
  };

  const removeImage = () => {
    setSelectedFile(null);
    setImage("");
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      // Upload first; ImgBB returns the permanent image URL used by the profile API.
      let imageUrl = image.trim();
      if (selectedFile) {
        imageUrl = await uploadProfileImage(selectedFile);
      }

      const body = { name: name.trim(), image: imageUrl };
      if (user.role === "vendor") body.businessName = businessName.trim();

      await apiRequest("/profile", {
        method: "PATCH",
        body: JSON.stringify(body),
      });

      toast.success("Profile updated successfully.");
      window.location.assign("/profile");
    } catch (error) {
      toast.error(error.message || "Could not update your profile.");
    } finally {
      setSaving(false);
    }
  };

  if (isPending || checking || !user) {
    return <Spinner label="Loading profile…" />;
  }

  const displayedImage = previewUrl || image;

  return (
    <div className="container-site max-w-3xl py-14">
      <p className="section-kicker">Your account</p>
      <h1 className="mt-2 text-3xl font-black">Profile settings</h1>
      <p className="mt-2 text-sm text-muted">
        Update your display details. Your role and subscription are managed separately.
      </p>

      <form onSubmit={submit} className="soft-card mt-7 space-y-5 p-6 sm:p-8">
        <div className="flex items-center gap-4">
          <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full bg-[#fff0e7] text-xl font-black text-[#bd412c]">
            {displayedImage ? (
              <img src={displayedImage} alt="Profile" className="h-full w-full object-cover" />
            ) : (
              user.name?.charAt(0)?.toUpperCase() || "U"
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate font-extrabold">{user.email}</p>
            <p className="mt-1 text-xs capitalize text-muted">{user.role} account</p>
            {selectedFile && (
              <p className="mt-1 max-w-xs truncate text-xs text-[#bd412c]">
                New image: {selectedFile.name}
              </p>
            )}
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-bold">Profile image</span>
          <div className="flex flex-col gap-3 rounded-xl border border-dashed border-[#e7cdbd] bg-[#fff8f2] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-bold">Upload a profile picture</p>
              <p className="mt-1 text-xs text-muted">JPG, PNG, WEBP or GIF · maximum 5 MB</p>
            </div>
            <label className="pizza-btn inline-flex cursor-pointer items-center justify-center text-center">
              Choose image
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="sr-only"
                onChange={handleImageChange}
                disabled={saving}
              />
            </label>
          </div>
          {(image || selectedFile) && (
            <button
              type="button"
              onClick={removeImage}
              disabled={saving}
              className="mt-2 text-xs font-bold text-rose-600 hover:underline disabled:opacity-50"
            >
              Remove profile image
            </button>
          )}
        </div>

        <label className="block">
          <span className="mb-1.5 block text-xs font-bold">Full name</span>
          <input
            className="pizza-input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            minLength={2}
            maxLength={80}
            required
          />
        </label>

        {user.role === "vendor" && (
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold">Restaurant / business name</span>
            <input
              className="pizza-input"
              value={businessName}
              onChange={(event) => setBusinessName(event.target.value)}
              placeholder="Your kitchen name"
              maxLength={100}
            />
          </label>
        )}

        <div className="rounded-xl bg-[#fff6ef] p-4 text-xs leading-6 text-[#786458]">
          Your selected image will be uploaded to ImgBB when you save. Role, blocked status,
          and Premium subscription status cannot be changed from profile settings.
        </div>

        <button disabled={saving} className="pizza-btn w-full" type="submit">
          {saving ? (selectedFile ? "Uploading and saving…" : "Saving…") : "Save changes"}
        </button>
      </form>
    </div>
  );
}
