import { InactiveCompaniesView } from "./view";
import { useInactiveCompanies } from "./viewmodel";

export default function InactiveCompaniesPage() {
  const methods = useInactiveCompanies();
  return <InactiveCompaniesView {...methods} />;
}
