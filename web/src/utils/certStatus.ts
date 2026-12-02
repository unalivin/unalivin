import type { Certification } from "@/types";

export const isCertActive = (cert: Certification, now = new Date()) =>
   !cert.expiryDate ||
   new Date(`${cert.expiryDate}T23:59:59Z`).getTime() >= now.getTime();

export const sortActiveFirst = (certs: Certification[], now = new Date()) => [
   ...certs.filter((c) => isCertActive(c, now)),
   ...certs.filter((c) => !isCertActive(c, now)),
];
