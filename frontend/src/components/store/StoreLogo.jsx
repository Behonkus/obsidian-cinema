import { STORE_NAME } from "@/lib/videoStore";

// The yellow torn-ticket store logo
export const StoreLogo = ({ size = "md", className = "" }) => {
  const s = { sm: "text-[8px] px-1.5 py-[1px]", md: "text-2xl px-5 py-1.5", lg: "text-5xl sm:text-6xl px-10 py-3" }[size];
  return (
    <span className={"rv-ticket rv-logo inline-block leading-none " + s + " " + className} data-testid={`store-logo-${size}`}>
      <span>{STORE_NAME}</span>
    </span>
  );
};
