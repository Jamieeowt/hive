import { LoaderCircle } from "lucide-react";

// small spinning circle shown inside buttons while it is performing an action
export default function ButtonSpinner({ size = 18 }) {
  return (
    <LoaderCircle size={size} className="animate-spin" aria-hidden="true" />
  );
}
