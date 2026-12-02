import type { ComponentType } from "react";

export interface Certification {
   id: number;
   name: string;
   type: string;
   issuer: string;
   issueDate: string;
   badgeId: string;
   badgeUrl: string;
   level?: string;
   expiryDate?: string;
   imageUrl: string;
}

export interface LearningBadge {
   id: number;
   name: string;
   type: string;
   issuer: string;
   issueDate: string;
   badgeId: string;
   badgeUrl: string;
   imageUrl: string;
   level?: string;
   expiryDate?: string;
}

export interface Achievement {
   id: number;
   title: string;
   organizer: string;
   date: string;
   type: string;
}

export interface CodingPlatformStat {
   username: string;
   url: string;
   problems_solved?: string;
   hard_solved?: string;
   contests?: string;
   best_rating?: string;
   best_contest_rank?: string;
   badge?: string;
   top_percentage?: string;
   problem_solving?: string;
   cpp?: string;
   solved_by_difficulty?: { easy: number; medium: number; hard: number };
   rating_history?: [string, number][];
   submission_weeks?: number[];
   contributions?: number;
   pull_requests?: number;
   longest_streak?: number;
   languages?: { name: string; percent: number }[];
   fetched?: string;
}

export type CodingPlatformStats = Record<string, CodingPlatformStat>;

export interface ContactOption {
   id: number;
   icon: string;
   title: string;
   value: string;
   link: string;
   message: string;
}

export interface EmailConfig {
   service_id: string;
   template_id: string;
   public_key: string;
   validation_pattern: string;
}

export interface Education {
   id: number;
   date: string;
   title: string;
   institution: string;
   department?: string;
   board?: string;
   field?: string;
   location: string;
   cgpa: string;
   achievements?: string[];
   skills: string[];
}

export interface CaseStudy {
   problem: string;
   built: string;
   decisions: string[];
   outcome: string;
}

export type EngagementSceneKey =
   | "landing-zone"
   | "security-controls"
   | "tf-modernize"
   | "mlops-loop"
   | "consulting-loop"
   | "aws-intern"
   | "ikarus-devops";

export interface ExperienceProject {
   name: string;
   date?: string;
   description: Record<string, string>;
   skills: string[];
   link?: string;
   linkLabel?: string;
   case_study?: CaseStudy;
   scene?: EngagementSceneKey;
}

export interface InternalContribution {
   title: string;
   type: "talk" | "publication" | "program";
   year?: string;
   count?: number;
}

export interface ProfessionalExperience {
   id: number;
   date: string;
   title: string;
   position?: string;
   company: string;
   location: string;
   summary: string;
   link?: string;
   description?: Record<string, string>;
   projects?: ExperienceProject[];
   scene?: EngagementSceneKey;
   internal_contributions?: InternalContribution[];
   internal_achievements?: InternalContribution[];
}

export interface PositionOfResponsibility {
   id: number;
   date: string;
   title: string;
   position: string;
   company: string;
   location: string;
   summary: string;
   description: Record<string, string>;
   skills: string[];
}

export interface SocialProfile {
   id: number;
   name: string;
   link: string;
   icon: string;
}

export interface SiteConfig {
   tech_stack?: string[];
   resume_url: string;
}

export interface Highlight {
   value: string;
   label: string;
   note?: string;
   derived_from?: "aws_samples" | "tfc_ambassador" | "leetcode_peak";
}

export interface ImpactStats {
   clients_served: string;
   clients_note: string;
   years_at_aws: string;
}

type StatsGroupKey =
   | "highlights"
   | "impact"
   | "delivery"
   | "open_source"
   | "competitive";

export type StatsTileKey =
   | "clients_served"
   | "years_at_aws"
   | "speaker_certs"
   | "talks"
   | "projects"
   | "certifications"
   | "badges"
   | "podium"
   | "merged_prs"
   | "stars"
   | "repos"
   | "answers"
   | "leetcode_rating"
   | "problems_solved"
   | "contests"
   | "hard_solved";

interface StatTileCopy {
   label: string;
   note?: string;
}

interface MergedPrsTileCopy extends StatTileCopy {
   note_coauthored_one: string;
   note_coauthored_many: string;
}

interface PlatformCopy {
   label: string;
}

interface CalendarCopy {
   label: string;
   current: string;
   less: string;
   more: string;
   loading: string;
   summary: string;
   days_one: string;
   days_many: string;
   tip: string;
   contributions_none: string;
   contributions_one: string;
   contributions_many: string;
}

interface GitHubCardCopy extends PlatformCopy {
   contributions: string;
   pull_requests: string;
   longest_streak: string;
   streak_value: string;
   updated: string;
   languages: string;
   profile_label: string;
   calendar: CalendarCopy;
}

interface LeetCodeCardCopy extends PlatformCopy {
   profile_label: string;
   top: string;
   best_rating: string;
   problems_solved: string;
   contests: string;
   rating_peak: string;
   activity_peak: string;
   activity_total: string;
   activity_summary: string;
   rating_contests: string;
   rating_summary: string;
   difficulty: string;
   easy: string;
   medium: string;
   hard: string;
}

interface PlatformsCopy {
   link_label: string;
   github: GitHubCardCopy;
   leetcode: LeetCodeCardCopy;
}

export interface StatsCopy {
   headings: Record<StatsGroupKey, string>;
   tiles: Record<StatsTileKey, StatTileCopy> & {
      merged_prs: MergedPrsTileCopy;
   };
   platforms: PlatformsCopy;
}

export type ProjectStatus = "active" | "beta" | "complete";

export type ProjectFilter =
   | "All"
   | "Featured"
   | "Community"
   | "Collab"
   | "Others";

export interface Project {
   id: number;
   title: string;
   description: string;
   date: string;
   status: ProjectStatus;
   version?: string;
   tools_tech: string[];
   features: string[];
   github: string;
   live: string;
   team?: string;
   organization?: string;
   contributors?: string[];
   case_study?: CaseStudy;
}

export interface OpenSourceContribution {
   repo: string;
   stars: number;
   title: string;
   url: string;
   status: "merged" | "open" | "closed";
   merged_at?: string;
   note?: string;
}

export interface CommunityDiscussion {
   repo: string;
   title: string;
   url: string;
   status: "accepted" | "helpful";
}

export type PipelineNodeId =
   | "ingest"
   | "train"
   | "ensemble"
   | "gate"
   | "registry"
   | "endpoint"
   | "drift"
   | "retrain";

export interface PipelineNodeCopy {
   title: string;
   detail: string[];
}

export interface PipelineDemoCopy {
   summary: string;
   footnote: string;
   nodes: Record<PipelineNodeId, PipelineNodeCopy>;
}

export type TerminalLineKind = "cmd" | "out" | "note";

export interface TerminalLine {
   kind: TerminalLineKind;
   text: string;
}

export interface TerminalScript {
   id: string;
   label: string;
   lines: TerminalLine[];
}

export interface TerminalDemoCopy {
   step_label: string;
   context: string;
   scripts: TerminalScript[];
}

export type BlueGreenEnv = "Blue" | "Green";

export interface BlueGreenRoute {
   listener: string;
   env: BlueGreenEnv;
   state: string;
}

export interface BlueGreenPanelCopy {
   tag: string;
   caption: string;
   routes: BlueGreenRoute[];
}

export interface BlueGreenDemoCopy {
   slider_label: string;
   hint: string;
   stack: string;
   before: BlueGreenPanelCopy;
   after: BlueGreenPanelCopy;
}

export interface ProjectDemosCopy {
   "13": BlueGreenDemoCopy;
   "49": PipelineDemoCopy;
   "52": TerminalDemoCopy;
}

export type NewsType =
   | "launch"
   | "oss"
   | "community"
   | "cert"
   | "award"
   | "work"
   | "education";

export interface NewsItem {
   date: string;
   type: NewsType;
   text: string;
   link?: string;
   impact?: "major" | "minor";
}

export interface ProjectsFile {
   spotlight_project_id?: number | null;
   featured_projects: Project[];
   collaborative_projects: Project[];
   other_projects: Project[];
   community_projects?: Project[];
   open_source_contributions?: OpenSourceContribution[];
   community_discussions?: CommunityDiscussion[];
   demos: ProjectDemosCopy;
}

export interface SkillsData {
   networking: string[];
   aws: string[];
   devops: string[];
   ai_tools: string[];
   languages: string[];
   frontend: string[];
   backend: string[];
   tools_platforms: string[];
   cs_fundamentals: string[];
   soft_skills: string[];
   areas_of_interest: string[];
}

export type SkillCategoryKey = keyof SkillsData;

interface SkillCategoryCopy {
   label: string;
}

export interface SkillsFile extends SkillsData {
   hero_stack?: string[];
   categories: Record<SkillCategoryKey, SkillCategoryCopy>;
}

export type ServiceKey =
   | "forward-deployed"
   | "landing-zones"
   | "iac-cicd"
   | "cloud-networking"
   | "mlops-genai"
   | "agent-tooling"
   | "full-stack";

export interface Service {
   id: number;
   key: ServiceKey;
   title: string;
   summary?: string;
   list: string[];
}

interface SectionCopy {
   nav: string;
   title: string;
   subtitle: string;
   blurb?: string;
}

interface ProjectSearchCopy {
   placeholder: string;
   label: string;
   clear: string;
   summary: string;
   order_spotlight: string;
   order_newest: string;
   empty_title: string;
   empty_body: string;
   reset: string;
   filter_label: string;
   filter_count_one: string;
   filter_count_many: string;
}

interface ProjectModalCopy {
   close: string;
   glance: string;
   tech: string;
   features: string;
   contributors: string;
   copy_link: string;
   link_copied: string;
   copy_failed: string;
   demos: Record<string, string>;
}

interface NewsTypeCopy {
   chip: string;
   label: string;
}

export interface SectionCopyMap extends Record<string, SectionCopy> {
   about: SectionCopy & {
      facts: {
         based_in: string;
         role: string;
         role_value: string;
         education: string;
         education_value: string;
         languages: string;
      };
   };
   experience: SectionCopy & {
      subsections: { positions: string };
      links: {
         source: string;
         source_label: string;
         details: string;
         details_label: string;
      };
      card: {
         responsibilities: string;
         skills: string;
         present: string;
         active_role: string;
      };
      modal: {
         close: string;
         contributions: string;
         achievements: string;
         skills: string;
         full_details: string;
      };
   };
   education: SectionCopy & {
      card: { cgpa: string; coursework: string };
      extras: { achievements_one: string; achievements_many: string };
   };
   projects: SectionCopy & {
      subsections: { open_source: string };
      links: {
         details: string;
         source: string;
         live: string;
         view_source: string;
         details_label: string;
         source_label: string;
         live_label: string;
      };
      search: ProjectSearchCopy;
      filters: Record<ProjectFilter, string>;
      card: { spotlight: string; evidence_label: string };
      project_status: Record<ProjectStatus, string>;
      evidence: { aws: string; live: string; source: string };
      open_source: Record<
         OpenSourceContribution["status"] | CommunityDiscussion["status"],
         string
      >;
      open_source_digest: {
         tabs: Record<
            OpenSourceContribution["status"] | CommunityDiscussion["status"],
            string
         >;
         group_label: string;
         show_all: string;
         close: string;
         search_placeholder: string;
         search_label: string;
         empty: string;
      };
      modal: ProjectModalCopy;
   };
   achievements: SectionCopy & {
      subsections: {
         certifications: string;
         badges: string;
         competitions: string;
      };
      certifications: {
         active_count: string;
         credential: string;
         level: string;
         expired: string;
         expires: string;
      };
      competitions: {
         podium: string;
         other: string;
         rank: string;
         place: string;
      };
   };
   services: SectionCopy & { cta: string; cta_label: string };
   stats: SectionCopy & { subsections: { platforms: string } };
   news: SectionCopy & {
      filters: {
         all: string;
         group_label: string;
         show_all: string;
         show_less: string;
      };
      types: Record<NewsType, NewsTypeCopy>;
   };
   contact: SectionCopy & {
      card_label: string;
      vcard: { label: string; hint: string };
      form: {
         name: string;
         name_placeholder: string;
         email: string;
         email_placeholder: string;
         message: string;
         message_placeholder: string;
         send: string;
         send_label: string;
         sending_label: string;
         invalid_email: string;
         send_failed: string;
         send_timeout: string;
      };
      sent: {
         title: string;
         thanks: string;
         again: string;
         log: {
            command: string;
            counting: string;
            writing: string;
            done: string;
         };
      };
   };
}

interface PaletteRowCopy {
   keywords: string;
   command: string;
}

interface PaletteActionCopy extends PaletteRowCopy {
   hint: string;
}

export interface UiCopy {
   new_tab: string;
   profile_label: string;
   skip_link: string;
   error: {
      title: string;
      body: string;
      refresh: string;
      refresh_label: string;
   };
   section: {
      loading: string;
      unavailable: string;
      unavailable_body: string;
      refresh: string;
   };
   nav: {
      label: string;
      home: string;
      top_label: string;
      navigate_label: string;
      palette_label: string;
      palette_key: string;
      contact: string;
      more: string;
      menu_open: string;
      menu_close: string;
      menu_label: string;
      menu_dismiss: string;
   };
   hero: {
      projects_cta: string;
      cv_cta: string;
      pdf_cta: string;
      latest: string;
      latest_pr: string;
      latest_project: string;
      scroll: string;
      scroll_label: string;
   };
   footer: {
      copyright: string;
      disclaimer: string;
      site: string;
      site_label: string;
      social: string;
      social_label: string;
      download_cv: string;
      easter_egg: string;
      end_line: string;
      hold_copy: string;
      copied: string;
      copy_failed: string;
      slide: string;
      slide_label: string;
      slide_sent: string;
      vitals: string;
      vitals_label: string;
      vitals_pending: string;
      vitals_pending_inp: string;
      visitor_gap: string;
      gap_hours: string;
      gap_minutes: string;
      gap_ahead: string;
      gap_behind: string;
      built_with: string;
      build: string;
      machine_link_label: string;
      machine_links: Record<"index.md" | "llms.txt" | "rss.xml", string>;
   };
   motion: {
      modes: { full: string; reduced: string };
      button: string;
      label: string;
      title: string;
   };
   back_to_top: string;
   toast_dismiss: string;
   case_study: {
      problem: string;
      built: string;
      decisions: string;
      outcome: string;
      inspect: string;
   };
   palette: {
      label: string;
      prompt: string;
      placeholder: string;
      close_key: string;
      empty: string;
      groups: {
         go: string;
         actions: string;
         under_the_hood: string;
         projects: string;
         elsewhere: string;
      };
      rows: {
         home: PaletteActionCopy;
         section: PaletteRowCopy;
         email: PaletteRowCopy & { copied: string; failed: string };
         cv: PaletteActionCopy;
         booking: PaletteActionCopy;
         motion: PaletteRowCopy & { hint_full: string; hint_reduced: string };
         llms: PaletteActionCopy;
         markdown: PaletteActionCopy;
         rss: PaletteActionCopy;
         vcard: PaletteActionCopy;
         project: PaletteRowCopy;
         profile: PaletteRowCopy;
      };
   };
   cv: {
      title: string;
      close: string;
      unavailable: string;
      download_instead: string;
      view_label: string;
      view_web: string;
      view_pages: string;
      pages_one: string;
      pages_many: string;
      loading: string;
      zoom_out: string;
      zoom_in: string;
      open_pdf: string;
      download: string;
      download_short: string;
      page_alt: string;
      sheet_label: string;
      load_failed: string;
   };
   common: {
      reload: string;
   };
   demo: {
      unavailable: string;
   };
}

export type IconMap = Record<string, ComponentType<{ size?: number | string }>>;
