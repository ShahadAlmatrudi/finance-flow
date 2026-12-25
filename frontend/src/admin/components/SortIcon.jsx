import { HiChevronDown, HiChevronUp, HiChevronUpDown } from "react-icons/hi2";

export default function SortIcon({ active, direction }) {
  if (!active) return <HiChevronUpDown className="sort-icon" aria-hidden="true" />;
  return direction === "asc" ? (
    <HiChevronUp className="sort-icon" aria-label="ascending" />
  ) : (
    <HiChevronDown className="sort-icon" aria-label="descending" />
  );
}
