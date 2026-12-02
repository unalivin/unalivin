import { useRef, useState, useCallback, useEffect, useReducer } from "react";
import { getSectionCopy } from "@data/sections";
import { CONTACT_EMAIL, type FormData } from "./contactConstants";
import { IDLE, sendReducer } from "./sendState";

const COPY = getSectionCopy("contact").form;

const EMAIL_PATTERN =
   /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])$/;

const buildMailto = ({ name, email, message }: FormData): string => {
   const subject = `Message from ${name}`;
   const body = `${message}\n\n${name}\n${email}`;
   return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

const useContactForm = () => {
   const formElementRef = useRef<HTMLFormElement>(null);
   const focusFirstFieldOnMountRef = useRef(false);
   const formRef = useCallback((node: HTMLFormElement | null) => {
      formElementRef.current = node;
      if (!node || !focusFirstFieldOnMountRef.current) return;
      focusFirstFieldOnMountRef.current = false;
      node
         .querySelector<HTMLInputElement>('input[name="name"]')
         ?.focus({ preventScroll: true });
   }, []);
   const clearTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
      undefined,
   );

   const [formData, setFormData] = useState<FormData>({
      name: "",
      email: "",
      message: "",
   });
   const [send, dispatch] = useReducer(sendReducer, IDLE);

   const showError = useCallback((message: string, field?: "email") => {
      dispatch({ type: "fail", message, field });
   }, []);

   useEffect(() => () => clearTimeout(clearTimerRef.current), []);

   const handleChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
         const { name, value } = e.target;
         setFormData((prev) => ({ ...prev, [name]: value }));
         dispatch({ type: "edit" });
      },
      [],
   );

   const handleSubmit = useCallback(
      (e: React.FormEvent<HTMLFormElement>) => {
         e.preventDefault();

         const form = formElementRef.current;
         if (!form) return;
         const honeypot =
            form.querySelector<HTMLInputElement>('[name="website"]');
         if (honeypot?.value) return;

         if (!EMAIL_PATTERN.test(formData.email)) {
            showError(COPY.invalid_email, "email");
            return;
         }

         const senderName = formData.name;
         try {
            window.location.href = buildMailto(formData);
         } catch {
            showError(COPY.send_failed);
            return;
         }
         dispatch({ type: "sent", name: senderName });
         setFormData({ name: "", email: "", message: "" });
         form.reset();
      },
      [formData, showError],
   );

   const dismissToast = useCallback(() => {
      dispatch({ type: "dismiss" });
      clearTimeout(clearTimerRef.current);
      clearTimerRef.current = setTimeout(
         () => dispatch({ type: "clear" }),
         300,
      );
   }, []);

   const resetConfirmation = useCallback(() => {
      focusFirstFieldOnMountRef.current = true;
      dispatch({ type: "reset" });
   }, []);

   return {
      formRef,
      formData,
      send,
      handleChange,
      handleSubmit,
      dismissToast,
      resetConfirmation,
   };
};

export default useContactForm;
