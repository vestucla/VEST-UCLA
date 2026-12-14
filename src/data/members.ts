// Shared member domain types for the VEST portal.
// Single source of truth for Firestore documents and UI.

export enum MemberStatus {
  Active = "active",
  Alumni = "alumni",
  /** Taken off the public roster. Shown with unlisted members. */
  Inactive = "inactive",
  /** Hidden from public pages until an admin lists them after graduation. */
  Unlisted = "unlisted",
}

/** Inactive and unlisted members stay off the public site and the Manage list. */
export function isOffRoster(status?: MemberStatus | null): boolean {
  return status === MemberStatus.Inactive || status === MemberStatus.Unlisted;
}

export enum MemberRole {
  Admin = "admin",
  Member = "member",
}

/** VEST-specific titles. A member can hold more than one. */
export enum VestTitle {
  President = "President",
  InternalVicePresident = "Internal Vice President",
  ExternalVicePresident = "External Vice President",
  DirectorOfFinance = "Director of Finance",
  DirectorOfMediaAndMarketing = "Director of Media & Marketing",
  DirectorOfDesign = "Director of Design",
  DirectorOfMembership = "Director of Membership",
  DirectorOfOutreach = "Director of Outreach",
  EngineeringFellowshipDirector = "Engineering Fellowship Director",
  DesignAndGrowthFellowshipDirector = "Design & Growth Fellowship Director",
  ProductAndStrategyFellowshipDirector = "Product & Strategy Fellowship Director",
}

/** Academic quarter they joined VEST. */
export enum JoinedQuarter {
  Fall = "Fall",
  Winter = "Winter",
  Spring = "Spring",
}

export interface Experience {
  company: string;
  role: string;
  // ISO-like strings keep things simple; can promote to date columns later.
  startDate?: string; // "2024-06" or "Summer 2024"
  endDate?: string; // undefined => current
  description?: string;
}

/** Firestore `members` document shape (plus uuid = doc id). */
export interface MemberDoc {
  uuid: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role?: MemberRole;
  status?: MemberStatus;
  profileCompleted?: boolean;
  createdAt?: string;

  // VEST-specific titles. vestTitle is the legacy single value.
  vestTitles?: VestTitle[];
  vestTitle?: VestTitle | null;
  classYear?: string;
  joinedYear?: string;
  joinedQuarter?: JoinedQuarter;

  // Profile content (filled by member)
  imageSrc?: string;
  bio?: string;
  interests?: string[];
  experiences?: Experience[];
  currentlyWorkingOn?: string;
  major?: string;
  city?: string;

  // Socials
  linkedin?: string;
  twitter?: string;
  github?: string;
  website?: string;

  // Gated contact — only visible to logged-in members
  phone?: string;
}

/** UI-facing member model (normalized from MemberDoc). */
export interface Member {
  uuid: string;
  id: string; // URL slug: firstName-lastName
  firstName: string;
  lastName: string;
  email: string;
  status: MemberStatus;
  role: MemberRole;

  vestTitles: VestTitle[];
  classYear?: string;
  joinedYear?: string;
  joinedQuarter?: JoinedQuarter;

  imageSrc?: string;
  bio?: string;
  interests: string[];
  currentlyWorkingOn?: string;
  major?: string;
  city?: string;

  experiences: Experience[];
  companies?: string[];

  linkedin?: string;
  twitter?: string;
  github?: string;
  website?: string;
  phone?: string;
}

export const VEST_TITLE_OPTIONS = Object.values(VestTitle);

export function isVestTitle(value: string): value is VestTitle {
  return (VEST_TITLE_OPTIONS as string[]).includes(value);
}

/** Keep titles in the canonical option order and drop duplicates. */
export function normalizeVestTitles(values: readonly string[]): VestTitle[] {
  const selected = new Set(values);
  return VEST_TITLE_OPTIONS.filter((title) => selected.has(title));
}

export function formatVestTitles(titles: readonly string[] | undefined): string {
  return (titles ?? []).filter(Boolean).join(" · ");
}
export const JOINED_QUARTER_OPTIONS = Object.values(JoinedQuarter);
export const MEMBER_ROLE_OPTIONS = Object.values(MemberRole);
export const MEMBER_STATUS_OPTIONS = Object.values(MemberStatus);

export function memberSlug(firstName: string, lastName: string): string {
  return `${firstName.toLowerCase()}-${lastName.toLowerCase()}`;
}

/** Canonical form used for storing and looking up member emails. */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export type ExperienceItem = Experience;
