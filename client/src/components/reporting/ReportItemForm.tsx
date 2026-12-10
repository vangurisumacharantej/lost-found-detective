import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FC,
  type FormEvent,
} from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ImagePlus,
  Lock,
  Map as MapIcon,
  MapPin,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { CATEGORY_LABELS } from '../../data/mockData';
import {
  deriveApproximateLocation,
  formatCoordinatesLabel,
  isValidCoordinates,
} from '../../services/locationService';
import type {
  ItemCategory,
  ItemReportType,
  LocationAccuracy,
  NewItemFormPayload,
  ReportedItem,
  ReportScope,
} from '../../types/domain';
import {
  getFallbackPhotoForCategory,
  SAMPLE_PHOTO_PRESETS,
} from '../../utils/itemMedia';
import { ErrorStateCard } from '../common/ErrorStateCard';
import { FourColorLoader } from '../common/FourColorLoader';
import { ItemImage } from '../common/ItemImage';
import { PageTransition } from '../common/MotionPrimitives';
import { TRANSITION_EASE } from '../common/motionConstants';
import {
  MapLocationPickerModal,
  type SelectedMapLocation,
} from '../map/MapLocationPickerModal';

interface ReportItemFormProps {
  mode: ItemReportType;
  defaultScope?: ReportScope;
  onSubmitReport: (payload: NewItemFormPayload) => ReportedItem;
  onCancel: () => void;
  onViewInDashboard: (type: ItemReportType) => void;
  onInspectMatches: (itemId: string) => void;
}

interface FormErrors {
  title?: string;
  category?: string;
  description?: string;
  location?: string;
  date?: string;
  imageUrl?: string;
}

const CATEGORIES: ItemCategory[] = [
  'electronics',
  'accessories',
  'bags',
  'documents',
  'clothing',
  'miscellaneous',
];

export const ReportItemForm: FC<ReportItemFormProps> = ({
  mode,
  defaultScope = 'campus',
  onSubmitReport,
  onCancel,
  onViewInDashboard,
  onInspectMatches,
}) => {
  const isLost = mode === 'lost';
  const todayIso = new Date().toISOString().split('T')[0];

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ItemCategory | ''>('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [latitude, setLatitude] = useState<number | undefined>(undefined);
  const [longitude, setLongitude] = useState<number | undefined>(undefined);
  const [locationAccuracy, setLocationAccuracy] =
    useState<LocationAccuracy>('manual');
  const [scope, setScope] = useState<ReportScope>(defaultScope);
  const [date, setDate] = useState(todayIso);
  const [imageUrl, setImageUrl] = useState('');
  const [imageName, setImageName] = useState('');
  const [privateClue, setPrivateClue] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [isMapPickerOpen, setIsMapPickerOpen] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [createdItem, setCreatedItem] = useState<ReportedItem | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({
        ...prev,
        imageUrl: 'Please select a PNG, JPG, or WEBP image file.',
      }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        imageUrl: 'Image size must be 5 MB or less.',
      }));
      return;
    }

    setIsUploadingImage(true);
    const reader = new FileReader();
    reader.onload = () => {
      setIsUploadingImage(false);
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
        setImageName(file.name);
        setErrors((prev) => ({ ...prev, imageUrl: undefined }));
      }
    };
    reader.onerror = () => {
      setIsUploadingImage(false);
      setErrors((prev) => ({
        ...prev,
        imageUrl: 'Could not read that photograph. Try another image file.',
      }));
    };
    reader.readAsDataURL(file);
  };

  const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleImageFile(file);
    }
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleImageFile(file);
    }
  };

  const handleConfirmMapLocation = (selection: SelectedMapLocation) => {
    setLatitude(selection.latitude);
    setLongitude(selection.longitude);
    setLocation(selection.locationName);
    setLocationAccuracy(selection.locationAccuracy);
    setScope(selection.scope);
    setErrors((p) => ({ ...p, location: undefined }));
    setIsMapPickerOpen(false);
  };

  const handleClearMapPin = () => {
    setLatitude(undefined);
    setLongitude(undefined);
    setLocationAccuracy('manual');
  };

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (title.trim().length < 3) {
      next.title = 'Enter a short, recognizable item name (at least 3 characters).';
    }
    if (!category) {
      next.category = 'Choose the closest category so matching works accurately.';
    }
    if (description.trim().length < 12) {
      next.description =
        'Add color, brand, size, or visible details (at least 12 characters).';
    }
    if (location.trim().length < 3) {
      next.location = isLost
        ? 'Specify where you last remember having the item or choose it on the map.'
        : 'Specify where the item was found or choose it on the map.';
    }
    if (!date) {
      next.date = 'Select the date.';
    }
    if (!imageUrl && !category) {
      next.imageUrl = 'Upload a photo or select a sample photo preset.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError(null);
    if (!validate() || !category) {
      setSubmitError('Please fix the highlighted fields before submitting.');
      return;
    }

    setIsSubmitting(true);
    const resolvedImage = imageUrl || getFallbackPhotoForCategory(category);
    const trimmedLocation = location.trim();
    const created = onSubmitReport({
      type: mode,
      title: title.trim(),
      category,
      description: description.trim(),
      location: trimmedLocation,
      locationName: trimmedLocation,
      latitude,
      longitude,
      locationAccuracy,
      locationVisibility: 'approximate',
      scope,
      date,
      imageUrl: resolvedImage,
      privateClue: privateClue.trim(),
    });
    setIsSubmitting(false);
    setCreatedItem(created);
  };

  const hasPinnedCoordinates = isValidCoordinates(latitude, longitude);

  if (createdItem) {
    return (
      <PageTransition className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#34A853]/12 text-[#1E7E34]">
              <CheckCircle2 className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#34A853]">
                {isLost ? 'Lost Report Saved' : 'Found Report Saved'}
              </p>
              <h1 className="text-xl font-bold text-slate-900">
                Your report is live in local preview
              </h1>
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row gap-4 rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4">
            <ItemImage
              src={createdItem.imageUrl}
              alt={createdItem.title}
              className="h-28 w-full sm:w-36 rounded-xl border border-slate-200 bg-white object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                <span>{CATEGORY_LABELS[createdItem.category]}</span>
                <span>·</span>
                <span>{createdItem.date}</span>
                <span className="rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[11px] capitalize text-slate-600">
                  {createdItem.scope}
                </span>
              </div>
              <h2 className="mt-1 text-base font-semibold text-slate-900">
                {createdItem.title}
              </h2>
              <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                {createdItem.description}
              </p>
              <p className="mt-2 flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {createdItem.locationName} (publicly shown as{' '}
                {createdItem.approximateLocation})
              </p>
            </div>
          </div>

          {createdItem.privateClue && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#4285F4]/20 bg-[#4285F4]/5 px-4 py-3 text-xs text-slate-700">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#4285F4]" />
              <span>
                Your private ownership clue and exact pin coordinates are
                protected and hidden from public candidate previews.
              </span>
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.985 }}
              onClick={() => onInspectMatches(createdItem.id)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#4285F4] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#1A73E8] cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              Scan in AI Match Centre
            </motion.button>
            <button
              type="button"
              onClick={() => onViewInDashboard(mode)}
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              View in {isLost ? 'My Lost Items' : 'My Found Items'}
            </button>
          </div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <button
        type="button"
        onClick={onCancel}
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs">
        <div className="border-b border-slate-100 pb-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                isLost
                  ? 'bg-[#EA4335]/10 text-[#C5221F]'
                  : 'bg-[#34A853]/10 text-[#1E7E34]'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isLost ? 'bg-[#EA4335]' : 'bg-[#34A853]'
                }`}
              />
              {isLost ? 'Lost Item Report' : 'Found Item Report'}
            </span>

            {/* Campus / Public Scope selector */}
            <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
              <span className="px-2 text-[11px] font-medium text-slate-500">
                Scope:
              </span>
              {(['campus', 'public'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setScope(s)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize transition-colors cursor-pointer ${
                    scope === s
                      ? 'bg-white text-[#1A73E8] shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
            {isLost ? 'Tell us what went missing' : 'Log an item you found'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            {isLost
              ? 'Clear photos and map placement help surface accurate matches—while keeping your verification clue and exact pin private.'
              : 'Share observable traits and where the item was found. Ordinary viewers see only the approximate area.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Item Name */}
            <div className="sm:col-span-2">
              <label
                htmlFor="item-title"
                className="block text-sm font-medium text-slate-800"
              >
                Item name <span className="text-[#EA4335]">*</span>
              </label>
              <input
                id="item-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title) setErrors((p) => ({ ...p, title: undefined }));
                }}
                placeholder={
                  isLost
                    ? 'e.g., White Wireless Earbuds in Charging Case'
                    : 'e.g., Navy Backpack Left Near Library Stairs'
                }
                className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  errors.title
                    ? 'border-[#EA4335] focus:ring-[#EA4335]/20'
                    : 'border-slate-200 focus:border-[#4285F4] focus:ring-[#4285F4]/20'
                }`}
              />
              {errors.title && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-[#C5221F]">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.title}
                </p>
              )}
            </div>

            {/* Category */}
            <div>
              <label
                htmlFor="item-category"
                className="block text-sm font-medium text-slate-800"
              >
                Category <span className="text-[#EA4335]">*</span>
              </label>
              <select
                id="item-category"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value as ItemCategory);
                  if (errors.category) {
                    setErrors((p) => ({ ...p, category: undefined }));
                  }
                }}
                className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                  errors.category
                    ? 'border-[#EA4335] focus:ring-[#EA4335]/20'
                    : 'border-slate-200 focus:border-[#4285F4] focus:ring-[#4285F4]/20'
                }`}
              >
                <option value="">Select a category</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-[#C5221F]">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.category}
                </p>
              )}
            </div>

            {/* Date */}
            <div>
              <label
                htmlFor="item-date"
                className="block text-sm font-medium text-slate-800"
              >
                {isLost ? 'Date lost' : 'Date found'}{' '}
                <span className="text-[#EA4335]">*</span>
              </label>
              <div className="relative mt-1.5">
                <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="item-date"
                  type="date"
                  max={todayIso}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    if (errors.date) setErrors((p) => ({ ...p, date: undefined }));
                  }}
                  className={`w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                    errors.date
                      ? 'border-[#EA4335] focus:ring-[#EA4335]/20'
                      : 'border-slate-200 focus:border-[#4285F4] focus:ring-[#4285F4]/20'
                  }`}
                />
              </div>
              {errors.date && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-[#C5221F]">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.date}
                </p>
              )}
            </div>

            {/* Location + Interactive Map Location Selector */}
            <div className="sm:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="item-location"
                  className="block text-sm font-medium text-slate-800"
                >
                  {isLost
                    ? 'Last seen location'
                    : 'Found location / current desk'}{' '}
                  <span className="text-[#EA4335]">*</span>
                </label>

                <button
                  type="button"
                  onClick={() => setIsMapPickerOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4285F4]/10 px-3 py-1.5 text-xs font-semibold text-[#1A73E8] transition-colors hover:bg-[#4285F4]/15 cursor-pointer"
                >
                  <MapIcon className="h-3.5 w-3.5" />
                  {hasPinnedCoordinates
                    ? 'Edit Location on Map'
                    : 'Choose Location on Map'}
                </button>
              </div>

              <div className="relative mt-1.5">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="item-location"
                  type="text"
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value);
                    if (errors.location) {
                      setErrors((p) => ({ ...p, location: undefined }));
                    }
                  }}
                  placeholder={
                    isLost
                      ? 'e.g., Union Station Platform 4 or pin on the interactive map'
                      : 'e.g., Science Atrium Security Desk or pin on the map'
                  }
                  className={`w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                    errors.location
                      ? 'border-[#EA4335] focus:ring-[#EA4335]/20'
                      : 'border-slate-200 focus:border-[#4285F4] focus:ring-[#4285F4]/20'
                  }`}
                />
              </div>

              {hasPinnedCoordinates ? (
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#4285F4]/20 bg-[#F5F9FF] px-3.5 py-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2 text-slate-700">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#1A73E8]">
                      <MapPin className="h-3.5 w-3.5" />
                      Map pin saved
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      ({formatCoordinatesLabel(latitude!, longitude!)})
                    </span>
                    <span className="text-slate-500">
                      · Publicly shown as:{' '}
                      <strong className="text-slate-700">
                        {deriveApproximateLocation(location)}
                      </strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearMapPin}
                    className="text-xs font-medium text-slate-500 hover:text-[#C5221F] cursor-pointer"
                  >
                    Clear pin
                  </button>
                </div>
              ) : (
                <p className="mt-1.5 text-xs text-slate-500">
                  Tip: Use <strong>Choose Location on Map</strong> to place a
                  draggable pin for nearby discovery without exposing your exact
                  address publicly.
                </p>
              )}

              {errors.location && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-[#C5221F]">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.location}
                </p>
              )}
            </div>

            {/* Description */}
            <div className="sm:col-span-2">
              <label
                htmlFor="item-description"
                className="block text-sm font-medium text-slate-800"
              >
                Public visual description <span className="text-[#EA4335]">*</span>
              </label>
              <textarea
                id="item-description"
                rows={3}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (errors.description) {
                    setErrors((p) => ({ ...p, description: undefined }));
                  }
                }}
                placeholder={
                  isLost
                    ? 'Describe color, material, visible wear, stickers, or straps without revealing private proof details.'
                    : 'Describe outer appearance and visible condition. Keep one unique detail private below to verify the owner.'
                }
                className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  errors.description
                    ? 'border-[#EA4335] focus:ring-[#EA4335]/20'
                    : 'border-slate-200 focus:border-[#4285F4] focus:ring-[#4285F4]/20'
                }`}
              />
              {errors.description && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-[#C5221F]">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.description}
                </p>
              )}
            </div>

            {/* Image Upload */}
            <div className="sm:col-span-2">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-slate-800">
                  Item photograph
                </label>
                <span className="text-xs text-slate-500">
                  PNG, JPG, WEBP up to 5 MB
                </span>
              </div>

              {isUploadingImage ? (
                <div className="mt-1.5 rounded-2xl border border-slate-200 bg-[#FAFBFD] p-6">
                  <FourColorLoader
                    variant="inline"
                    message="Uploading your photograph..."
                  />
                </div>
              ) : !imageUrl ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={onDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-colors ${
                    dragActive
                      ? 'border-[#4285F4] bg-[#4285F4]/5'
                      : errors.imageUrl
                      ? 'border-[#EA4335]/70 bg-[#EA4335]/5'
                      : 'border-slate-200 bg-[#FAFBFD] hover:border-[#4285F4]/50 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#4285F4]/10 text-[#1A73E8]">
                    <UploadCloud className="h-5 w-5" />
                  </span>
                  <p className="mt-3 text-sm font-medium text-slate-800">
                    Drag &amp; drop a photo here, or{' '}
                    <span className="text-[#1A73E8] underline">browse</span>
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Stored in browser preview memory in Phase 1
                  </p>
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.22, ease: TRANSITION_EASE }}
                  className="mt-1.5 flex flex-col sm:flex-row items-center gap-4 rounded-2xl border border-slate-200 bg-[#FAFBFD] p-4"
                >
                  <ItemImage
                    src={imageUrl}
                    alt="Uploaded item preview"
                    className="h-28 w-full sm:w-40 rounded-xl border border-slate-200 bg-white object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {imageName || 'Selected preview photograph'}
                    </p>
                    <p className="mt-0.5 text-xs text-[#34A853] font-medium">
                      Ready for candidate matching preview
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <ImagePlus className="h-3.5 w-3.5" />
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setImageUrl('');
                          setImageName('');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#C5221F] hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={onFileChange}
                className="hidden"
              />

              {errors.imageUrl && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-[#C5221F]">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.imageUrl}
                </p>
              )}

              {/* Quick sample photo presets */}
              <div className="mt-3">
                <p className="text-xs font-medium text-slate-500">
                  Or choose a realistic sample photograph:
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {SAMPLE_PHOTO_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setImageUrl(preset.imageUrl);
                        setImageName(preset.label);
                        if (!category) setCategory(preset.category);
                        setErrors((p) => ({
                          ...p,
                          imageUrl: undefined,
                          category: undefined,
                        }));
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        imageName === preset.label
                          ? 'border-[#4285F4] bg-[#4285F4]/10 text-[#1A73E8]'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <ItemImage
                        src={preset.imageUrl}
                        alt=""
                        className="h-4 w-4 rounded object-cover"
                      />
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Private Ownership Clue */}
            <div className="sm:col-span-2 rounded-2xl border border-[#4285F4]/20 bg-[#F5F9FF] p-4">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-[#1A73E8]" />
                <label
                  htmlFor="item-private-clue"
                  className="text-sm font-semibold text-slate-900"
                >
                  Private ownership clue{' '}
                  <span className="font-normal text-slate-500">(Recommended)</span>
                </label>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                {isLost
                  ? 'Add a detail only you would know (engraving, wallpaper, item inside a pocket). Never shown in public listings.'
                  : 'Note one hidden detail from the item (e.g., initials inside lid or key tag number) to verify claimants privately.'}
              </p>
              <input
                id="item-private-clue"
                type="text"
                value={privateClue}
                onChange={(e) => setPrivateClue(e.target.value)}
                placeholder={
                  isLost
                    ? 'e.g., Initials "M.L." inside the lid or BIO-204 notebook inside'
                    : 'e.g., Name on inside tag or sticker on bottom'
                }
                className="mt-2.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#4285F4] focus:outline-none focus:ring-2 focus:ring-[#4285F4]/20"
              />
            </div>
          </div>

          {submitError && (
            <ErrorStateCard
              category="form"
              compact
              message={submitError}
              nextStep="Complete the required fields marked with * and submit again."
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <div>
              {isSubmitting && (
                <FourColorLoader
                  variant="inline"
                  message="Submitting your report..."
                />
              )}
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <motion.button
                type="submit"
                disabled={isSubmitting}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.985 }}
                className={`rounded-xl px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors disabled:opacity-60 cursor-pointer ${
                  isLost
                    ? 'bg-[#4285F4] hover:bg-[#1A73E8]'
                    : 'bg-[#34A853] hover:bg-[#2B8E45]'
                }`}
              >
                {isLost ? 'Submit Lost Report' : 'Submit Found Report'}
              </motion.button>
            </div>
          </div>
        </form>
      </div>

      {isMapPickerOpen && (
        <MapLocationPickerModal
          isOpen={isMapPickerOpen}
          reportType={mode}
          initialSelection={{
            latitude,
            longitude,
            locationName: location,
            approximateLocation: deriveApproximateLocation(location),
            locationAccuracy,
            scope,
          }}
          onClose={() => setIsMapPickerOpen(false)}
          onConfirm={handleConfirmMapLocation}
        />
      )}
    </PageTransition>
  );
};
