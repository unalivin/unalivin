export type SendState =
   | { status: "idle" }
   | { status: "sending" }
   | {
        status: "error";
        message: string;
        field?: "email";
        toast: boolean;
     }
   | { status: "sent"; name: string };

export type SendEvent =
   | { type: "submit" }
   | { type: "sent"; name: string }
   | { type: "fail"; message: string; field?: "email" }
   | { type: "settle" }
   | { type: "edit" }
   | { type: "dismiss" }
   | { type: "clear" }
   | { type: "reset" };

export const IDLE: SendState = { status: "idle" };

export const sendReducer = (state: SendState, event: SendEvent): SendState => {
   switch (event.type) {
      case "submit":
         return { status: "sending" };
      case "sent":
         return { status: "sent", name: event.name };
      case "fail":
         return {
            status: "error",
            message: event.message,
            field: event.field,
            toast: true,
         };
      case "settle":
         return state.status === "sending" ? IDLE : state;
      case "edit":
         return state.status === "error" ? IDLE : state;
      case "dismiss":
         return state.status === "error" && state.toast
            ? { ...state, toast: false }
            : state;
      case "clear":
         return state.status === "error" && !state.toast ? IDLE : state;
      case "reset":
         return state.status === "sent" ? IDLE : state;
   }
};
