import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Pencil, Plus, Trash2, Upload } from "lucide-react";
import { Notice } from "@/components/site/Shared";
import { formatDh, formatKm, slugify } from "@/lib/site";
import { trpc } from "@/lib/trpc";
import { MAX_VEHICLE_IMAGES, MAX_VEHICLE_IMAGE_BYTES, parseVehicleImageUrls } from "@shared/vehicleImages";

type VehicleRow = { id: number; slug: string; brand: string; model: string; year: number; priceDh: number; mileageKm: number; fuel: string; transmission: string; powerCv: number | null; category: string; description: string; equipment: string[]; images: string[]; availability: "available" | "reserved" | "sold"; published: number; featured: number; warrantyNote: string | null };
type VehicleDraft = { slug: string; brand: string; model: string; year: string; priceDh: string; mileageKm: string; fuel: string; transmission: string; powerCv: string; category: string; description: string; equipment: string; images: string; availability: "available" | "reserved" | "sold"; published: boolean; featured: boolean; warrantyNote: string };
const blank: VehicleDraft = { slug: "", brand: "", model: "", year: "", priceDh: "", mileageKm: "", fuel: "", transmission: "", powerCv: "", category: "", description: "", equipment: "", images: "", availability: "available", published: false, featured: false, warrantyNote: "" };
function fromRow(row: VehicleRow): VehicleDraft { return { slug: row.slug, brand: row.brand, model: row.model, year: String(row.year), priceDh: String(row.priceDh), mileageKm: String(row.mileageKm), fuel: row.fuel, transmission: row.transmission, powerCv: row.powerCv === null ? "" : String(row.powerCv), category: row.category, description: row.description, equipment: row.equipment.join("\n"), images: row.images.join("\n"), availability: row.availability, published: Boolean(row.published), featured: Boolean(row.featured), warrantyNote: row.warrantyNote || "" }; }
function readImage(file: File) { return new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Lecture impossible")); reader.onerror = () => reject(new Error("Lecture impossible")); reader.readAsDataURL(file); }); }

export default function VehicleManager() {
  const utils = trpc.useUtils();
  const query = trpc.automajorel.admin.vehicles.useQuery();
  const upload = trpc.automajorel.admin.uploadImage.useMutation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<VehicleDraft | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const afterSave = () => { setDraft(null); setEditingId(null); setMessage("Le véhicule est enregistré."); setError(""); void utils.automajorel.admin.vehicles.invalidate(); void utils.automajorel.inventory.list.invalidate(); };
  const create = trpc.automajorel.admin.createVehicle.useMutation({ onSuccess: afterSave, onError: () => setError("Impossible d’enregistrer ce véhicule. Vérifiez les champs et le slug.") });
  const update = trpc.automajorel.admin.updateVehicle.useMutation({ onSuccess: afterSave, onError: () => setError("Impossible de mettre à jour ce véhicule.") });
  const remove = trpc.automajorel.admin.deleteVehicle.useMutation({ onSuccess: () => { void utils.automajorel.admin.vehicles.invalidate(); void utils.automajorel.inventory.list.invalidate(); setMessage("Véhicule supprimé."); }, onError: () => setError("La suppression a échoué.") });
  const startNew = () => { setEditingId(null); setDraft({ ...blank }); setMessage(""); setError(""); };
  const edit = (row: VehicleRow) => { setEditingId(row.id); setDraft(fromRow(row)); setMessage(""); setError(""); };
  const updateField = (key: keyof VehicleDraft, value: string | boolean) => setDraft(current => current ? ({ ...current, [key]: value, ...(key === "brand" || key === "model" ? { slug: slugify(`${key === "brand" ? String(value) : current.brand} ${key === "model" ? String(value) : current.model}`) } : {}) }) : current);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft) return;
    const images = parseVehicleImageUrls(draft.images);
    if (images.length > MAX_VEHICLE_IMAGES) {
      setError("Six photos maximum par véhicule. Supprimez une URL avant d’en importer d’autres.");
      return;
    }
    setError("");
    const payload = { slug: draft.slug, brand: draft.brand, model: draft.model, year: Number(draft.year), priceDh: Number(draft.priceDh), mileageKm: Number(draft.mileageKm), fuel: draft.fuel, transmission: draft.transmission, powerCv: draft.powerCv ? Number(draft.powerCv) : null, category: draft.category, description: draft.description, equipment: draft.equipment.split(/[\n,]/).map(value => value.trim()).filter(Boolean), images, availability: draft.availability, published: draft.published, featured: draft.featured, warrantyNote: draft.warrantyNote.trim() || null };
    if (editingId) update.mutate({ id: editingId, ...payload }); else create.mutate(payload);
  };

  const uploadPhotos = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (!files.length || !draft) return;
    const existing = parseVehicleImageUrls(draft.images);
    const availableSlots = MAX_VEHICLE_IMAGES - existing.length;
    if (availableSlots <= 0) { setError("Six photos maximum par véhicule. Supprimez une URL avant d’en importer d’autres."); event.target.value = ""; return; }
    if (files.length > availableSlots) { setError("Six photos maximum par véhicule. Supprimez une URL avant d’en importer d’autres."); event.target.value = ""; return; }
    const invalid = files.find(file => !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > MAX_VEHICLE_IMAGE_BYTES);
    if (invalid) { setError("Formats acceptés : JPG, PNG ou WebP, avec 5 Mo maximum par image."); event.target.value = ""; return; }
    setError("");
    let uploaded = 0;
    try {
      for (const file of files) {
        const dataUrl = await readImage(file);
        const result = await upload.mutateAsync({ dataUrl, prefix: "vehicles" });
        setDraft(current => {
          if (!current) return current;
          const currentImages = parseVehicleImageUrls(current.images);
          if (currentImages.length >= MAX_VEHICLE_IMAGES) return current;
          return { ...current, images: [...currentImages, result.url].join("\n") };
        });
        uploaded += 1;
      }
      if (uploaded > 0) setMessage("Photos stockées dans Supabase Storage.");
    } catch {
      setError("Une ou plusieurs photos n’ont pas pu être importées. Les photos déjà téléversées sont conservées.");
    } finally {
      event.target.value = "";
    }
  };

  const imageCount = draft ? parseVehicleImageUrls(draft.images).length : 0;
  return <>
    <div className="admin-title-row"><div><span className="eyebrow">CATALOGUE PUBLIC</span><h1>Véhicules</h1></div><button className="button button-red" onClick={startNew}><Plus size={15} /> Ajouter un véhicule</button></div>
    <div className="notice notice-info">Aucun véhicule de démonstration n’est préchargé. Une annonce ne devient publique que lorsque vous cochez « Publier » et qu’elle est marquée disponible.</div>
    {message && <Notice kind="success">{message}</Notice>}{error && <Notice kind="error">{error}</Notice>}
    {draft && <div className="admin-card"><h2>{editingId ? "Modifier le véhicule" : "Ajouter un véhicule"}</h2><form className="admin-form" onSubmit={submit}>
      <div><label>Marque *</label><input required maxLength={80} value={draft.brand} onChange={event => updateField("brand", event.target.value)} /></div><div><label>Modèle *</label><input required maxLength={120} value={draft.model} onChange={event => updateField("model", event.target.value)} /></div>
      <div><label>Slug URL *</label><input required pattern="[a-z0-9]+(-[a-z0-9]+)*" value={draft.slug} onChange={event => updateField("slug", event.target.value)} /></div><div><label>Année *</label><input required type="number" min="1950" max="2100" value={draft.year} onChange={event => updateField("year", event.target.value)} /></div>
      <div><label>Prix (DH) *</label><input required type="number" min="0" value={draft.priceDh} onChange={event => updateField("priceDh", event.target.value)} /></div><div><label>Km *</label><input required type="number" min="0" value={draft.mileageKm} onChange={event => updateField("mileageKm", event.target.value)} /></div>
      <div><label>Carburant *</label><input required maxLength={40} placeholder="Essence, Diesel…" value={draft.fuel} onChange={event => updateField("fuel", event.target.value)} /></div><div><label>Transmission *</label><input required maxLength={40} placeholder="Automatique, Manuelle…" value={draft.transmission} onChange={event => updateField("transmission", event.target.value)} /></div>
      <div><label>Catégorie *</label><input required maxLength={60} placeholder="SUV, Berline…" value={draft.category} onChange={event => updateField("category", event.target.value)} /></div><div><label>Puissance (ch)</label><input type="number" min="0" value={draft.powerCv} onChange={event => updateField("powerCv", event.target.value)} /></div>
      <div className="field-full"><label>Description *</label><textarea required minLength={10} maxLength={10000} value={draft.description} onChange={event => updateField("description", event.target.value)} /></div>
      <div className="field-full"><label>Équipements (un par ligne)</label><textarea value={draft.equipment} onChange={event => updateField("equipment", event.target.value)} /></div>
      <div className="field-full"><label>Photos ({imageCount}/{MAX_VEHICLE_IMAGES} maximum) — URL, une par ligne</label><textarea placeholder="https://…/storage/v1/object/public/public-media/…" value={draft.images} onChange={event => updateField("images", event.target.value)} /><div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 9, flexWrap: "wrap" }}><button className="button button-outline button-small" type="button" disabled={upload.isPending || imageCount >= MAX_VEHICLE_IMAGES} onClick={() => fileInputRef.current?.click()}><Upload size={14} /> {upload.isPending ? "Import en cours…" : "Importer des photos"}</button><input ref={fileInputRef} className="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={upload.isPending || imageCount >= MAX_VEHICLE_IMAGES} onChange={uploadPhotos} /><span className="field-help">Sélection multiple · JPG, PNG ou WebP · 5 Mo max par fichier · six images maximum par véhicule.</span></div></div>
      <div><label>Disponibilité</label><select value={draft.availability} onChange={event => updateField("availability", event.target.value as VehicleDraft["availability"])}><option value="available">Disponible</option><option value="reserved">Réservé</option><option value="sold">Vendu</option></select></div><div><label>Garantie (si confirmée)</label><input maxLength={300} value={draft.warrantyNote} onChange={event => updateField("warrantyNote", event.target.value)} /></div>
      <div className="admin-checks"><label><input type="checkbox" checked={draft.published} onChange={event => updateField("published", event.target.checked)} /> Publier</label><label><input type="checkbox" checked={draft.featured} onChange={event => updateField("featured", event.target.checked)} /> Mettre en avant</label></div>
      <div className="field-full form-actions"><button className="button button-red" type="submit" disabled={create.isPending || update.isPending || upload.isPending}>Enregistrer</button><button className="button button-outline" type="button" onClick={() => setDraft(null)}>Annuler</button></div>
    </form></div>}
    <div className="admin-card"><h2>Annonces ({query.data?.length ?? 0})</h2>{query.isLoading ? <p>Chargement…</p> : query.data?.length ? query.data.map(row => { const item = row as VehicleRow; return <div className="admin-row" key={item.id}><div><h3>{item.brand} {item.model} · {item.year}</h3><p>{formatDh(item.priceDh)} DH · {formatKm(item.mileageKm)} · {item.fuel} · {item.transmission}</p><p>/{item.slug} · {item.published ? "Publié" : "Brouillon"} · {item.availability}</p></div><div className="admin-row-actions"><button className="button button-outline button-small" onClick={() => edit(item)}><Pencil size={13} /> Modifier</button><button className="button button-outline button-small" onClick={() => { if (window.confirm(`Supprimer ${item.brand} ${item.model} ?`)) remove.mutate({ id: item.id }); }}><Trash2 size={13} /> Supprimer</button></div></div>; }) : <p>Aucun véhicule enregistré. Ajoutez les véhicules réellement disponibles avant publication.</p>}</div>
  </>;
}
