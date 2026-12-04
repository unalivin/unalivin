import type { ComponentType } from "react";
import { Mail } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { BLUE_LIGHT } from "@/constants/theme";
import { GitHubIcon, InstagramIcon, XIcon } from "./ContactIcons";
import type { IconStyleProps } from "./ContactIcons";

interface ContactColors {
   accent: string;
   bg: string;
   border: string;
}

const tone = (accent: string, rgb: string): ContactColors => ({
   accent,
   bg: `rgba(${rgb},0.08)`,
   border: `rgba(${rgb},0.15)`,
});

const CONTACT_COLORS = {
   email: tone(BLUE_LIGHT, "96,165,250"),
   github: tone("#b4b4b4", "180,180,180"),
   x: tone("#e7e9ea", "231,233,234"),
   instagram: tone("#e1306c", "225,48,108"),
};

interface ContactMeta {
   Icon: ComponentType<IconStyleProps> | LucideIcon;
   colors: ContactColors;
}

export const DEFAULT_CONTACT_META: ContactMeta = {
   Icon: Mail,
   colors: CONTACT_COLORS.email,
};

export const CONTACT_META: Record<string, ContactMeta> = {
   MdOutlineEmail: DEFAULT_CONTACT_META,
   FaGithub: { Icon: GitHubIcon, colors: CONTACT_COLORS.github },
   FaXTwitter: { Icon: XIcon, colors: CONTACT_COLORS.x },
   FiInstagram: { Icon: InstagramIcon, colors: CONTACT_COLORS.instagram },
};

export const CONTACT_EMAIL = "unalivin@proton.me";

export interface FormData {
   name: string;
   email: string;
   message: string;
}
