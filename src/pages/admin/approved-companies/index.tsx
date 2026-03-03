import { ApprovedCompaniesView } from "./view";
import { useApprovedCompanies } from "./viewmodel";

export default function ApprovedCompaniesPage() {
  const methods = useApprovedCompanies();
  return <ApprovedCompaniesView {...methods} />;
}
