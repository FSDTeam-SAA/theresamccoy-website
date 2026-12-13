// Shapes returned by the public marketplace endpoints (theresamccoy_backend_nestjs).
// Contact fields are redacted for anonymous callers, so they are never read here.

export type Certification = {
  title: string;
  issuer?: string;
  year?: number;
  documentUrl?: string;
};

export type PortfolioItem = {
  title: string;
  description?: string;
  department?: string;
  fileUrl?: string;
};

export type WorkHistoryItem = {
  title: string;
  industry?: string;
  employmentType?: string;
  workMode?: string;
  startYear?: number;
  endYear?: number;
  isCurrent?: boolean;
  description?: string;
};

/** GET /bookkeeper and GET /bookkeeper/:id (approved profiles only). */
export type PublicBookkeeper = {
  _id: string;
  /** User id: use it for GET /reviews/user/:userId. */
  userId: string;
  firstName?: string;
  lastName?: string;
  city?: string;
  state?: string;
  profilePicture?: string;
  professionalTitle?: string;
  profileTagline?: string;
  professionalBio?: string;
  industryExperience?: string;
  languages?: string[];
  skills?: string[];
  specializations?: string[];
  bookkeepingselect?: string[];
  certifications?: Certification[];
  portfolio?: PortfolioItem[];
  workHistory?: WorkHistoryItem[];
  assessmentHighlights?: string[];
  ownWordsQuote?: string;
  hourlyRate?: number;
  projectsCompleted?: number;
  yearsOfExperience?: number;
  availability?: string;
  workArrangement?: string;
  generatedCv?: GeneratedCv | null;
  // Software proficiency (DTO spellings kept; see lib/view.ts).
  quiceBooksOnline?: string;
  quickBooksDesktop?: string;
  xero?: string;
  freshBooks?: string;
  waveAccounting?: string;
  excelSheets?: string;
  billMemo?: string;
  gusto?: string;
};

/** AI-generated CV (free-form; only the fields the profile page reads). */
export type GeneratedCv = {
  headline?: string;
  summary?: string;
  [key: string]: unknown;
};

export type PageMeta = { page: number; limit: number; total: number };

export type BookkeeperPage = { data: PublicBookkeeper[]; meta: PageMeta };

export type Review = {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewerId?: {
    firstName?: string;
    lastName?: string;
    profilePicture?: string;
  };
  engagementId?: { projectTitle?: string };
};

/** GET /reviews/user/:userId */
export type ReviewsResponse = {
  data: Review[];
  summary: { averageRating: number; totalReviews: number };
};

/** GET /course/catalog/public */
export type CatalogCourse = {
  _id: string;
  name: string;
  description?: string;
  photo?: string;
  instructor?: string;
  level?: string;
  price?: number;
};

/** GET /track/public */
export type PublicTrack = {
  _id: string;
  name: string;
  description?: string;
  photo?: string;
  courseIds?: { _id: string; name: string; level?: string }[];
};

/** GET /subscribe */
export type Plan = {
  _id: string;
  planName: string;
  price: number;
  features?: string[];
};
